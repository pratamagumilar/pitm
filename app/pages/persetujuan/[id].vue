<script setup lang="ts">
import { fixedVariableCosts, rabDraftSchema, rabSubtotal, rabTaxSummary, rabTransportDetails, services, variableCosts, type RabItemInput, type RabTransportItem } from '#shared/rab'

definePageMeta({ layout: 'workspace', middleware: 'reviewer', key: route => route.path })
useHead({ title: 'Tinjau RAB' })
const route = useRoute()
const endpoint = `/api/approval/${encodeURIComponent(String(route.params.id))}` as const
const { data, status, error: loadError, refresh } = await useFetch(endpoint)
const draft = computed(() => rabDraftSchema.safeParse(data.value?.snapshot).data)
const legacyPpn = computed(() => (data.value?.snapshot as { legacyPpn?: string } | undefined)?.legacyPpn)
const groups = computed<{ title: string, items: RabItemInput[], transport?: RabTransportItem[] }[]>(() => {
  const rab = draft.value
  if (!rab) return []
  const variable = (Object.keys(fixedVariableCosts) as (keyof typeof fixedVariableCosts)[]).map(code => ({ ...rab.variable[code], name: fixedVariableCosts[code] }))
    .filter(row => row.unit || row.quantity || row.unitPrice)
  return [
    ...rab.works.map((work, index) => ({ title: `A${index + 1}. ${work.name || services[work.code]}`, items: work.items })),
    { title: 'B. Variable Cost', items: [...rab.nidi.map(row => ({ ...row, name: `NIDI — ${row.name || 'Lainnya'}` })), ...variable], transport: rabTransportDetails(rab) },
    ...(rab.legacy.length ? [{ title: 'Rincian draf lama', items: rab.legacy }] : []),
  ]
})
const allItems = computed(() => groups.value.flatMap(group => [...group.items, ...(group.transport ?? [])]))
const totals = computed(() => rabTaxSummary(allItems.value, draft.value?.ppn ?? ''))
const confirmation = useTemplateRef('confirmation')
const decision = ref<'APPROVED' | 'REJECTED'>('APPROVED')
const reason = ref('')
const busy = ref(false)
const error = ref('')

function confirmDecision(value: typeof decision.value) {
  if (busy.value) return
  decision.value = value
  error.value = ''
  confirmation.value?.showModal()
}

async function decide() {
  if (!data.value || busy.value) return
  busy.value = true
  try {
    await $fetch(endpoint, { method: 'POST', body: { version: data.value.version, decision: decision.value, reason: reason.value } })
    confirmation.value?.close()
    await navigateTo({ path: '/persetujuan', query: { hasil: decision.value === 'APPROVED' ? 'setuju' : 'tolak' } }, { replace: true })
  } catch (cause) {
    const code = (cause as { statusCode?: number }).statusCode
    if (code === 409) {
      confirmation.value?.close()
      await navigateTo({ path: '/persetujuan', query: { hasil: 'berubah' } }, { replace: true })
    } else {
      error.value = 'Keputusan gagal disimpan. Coba lagi.'
    }
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main id="main" class="shell workspace">
    <NuxtLink class="back-link" to="/persetujuan">‹ Persetujuan RAB</NuxtLink>
    <div class="page-heading"><div><h1>{{ draft?.title || 'Tinjau RAB' }}</h1><p v-if="draft?.location" class="muted">{{ draft.location }}</p></div><span v-if="draft" class="draft-label">On Review</span></div>
    <p v-if="status === 'pending'" class="panel-line muted" role="status">Memuat RAB…</p>
    <div v-else-if="!draft" class="panel-line">
      <p class="error" role="alert">{{ loadError?.statusCode === 404 ? 'Pengajuan ini sudah tidak aktif.' : 'RAB tidak dapat dimuat.' }}</p>
      <button v-if="loadError?.statusCode !== 404" type="button" class="button subtle" @click="refresh()">Coba lagi</button>
    </div>
    <template v-else>
      <p v-if="draft.notes" class="editor-section" style="white-space: pre-wrap; overflow-wrap: anywhere">{{ draft.notes }}</p>
      <section v-for="group in groups" :key="group.title" class="editor-section">
        <h2>{{ group.title }}</h2>
        <p v-if="!group.items.length && !group.transport" class="muted">Tidak ada rincian.</p>
        <div v-if="group.items.length" class="table-scroll"><table>
          <caption class="sr-only">{{ group.title }}</caption>
          <thead><tr><th scope="col">Uraian</th><th scope="col">Kapasitas / Satuan</th><th scope="col">Volume</th><th scope="col">Harga Satuan (Rp)</th><th scope="col">Jumlah</th></tr></thead>
          <tbody><tr v-for="(row, index) in group.items" :key="index">
            <td>{{ row.name || '—' }}</td><td>{{ row.unit || '—' }}</td><td>{{ row.quantity || '—' }}</td><td>{{ row.unitPrice || '—' }}</td><td>{{ rabSubtotal([row], '—') }}</td>
          </tr></tbody>
        </table></div>
        <section v-if="group.transport" class="rab-work" aria-labelledby="review-transport-title">
          <div class="subtotal rab-transport-heading"><h3 id="review-transport-title">4. {{ variableCosts.TRANSPORT }}</h3><strong>{{ rabSubtotal(group.transport) }}</strong></div>
          <p v-if="!group.transport.length" class="rab-empty muted">Tidak ada rincian transportasi dan akomodasi.</p>
          <div v-else class="table-scroll"><table>
            <caption class="sr-only">Rincian transportasi dan akomodasi</caption>
            <thead><tr><th scope="col">No.</th><th scope="col">Uraian</th><th scope="col">Volume</th><th scope="col">Harga Satuan (Rp)</th><th scope="col">Jumlah</th><th scope="col">Keterangan</th></tr></thead>
            <tbody><tr v-for="(row, index) in group.transport" :key="index">
              <td>{{ index + 1 }}</td><td>{{ row.name || '—' }} <small v-if="row.unit">({{ row.unit }})</small></td><td>{{ row.quantity || '—' }}</td><td>{{ row.unitPrice || '—' }}</td><td>{{ rabSubtotal([row], '—') }}</td><td>{{ row.remark || '—' }}</td>
            </tr></tbody>
          </table></div>
        </section>
      </section>
      <section class="editor-section rab-grand-total" aria-labelledby="approval-totals">
        <h2 id="approval-totals">Ringkasan biaya</h2>
        <div class="subtotal"><span>Subtotal</span><output>{{ rabSubtotal(allItems) }}</output></div>
        <div class="subtotal"><span>PPN{{ draft.ppn ? ` (${draft.ppn}%)` : '' }}</span><output>{{ totals?.tax }}</output></div>
        <div class="subtotal"><strong>Jumlah Total</strong><output>{{ totals?.total }}</output></div>
        <p v-if="legacyPpn" class="legacy-tax-warning">Draf ini memiliki nominal PPN lama yang tidak dimasukkan ke total.</p>
      </section>
      <div class="approval-actions">
        <button class="button subtle error" type="button" @click="confirmDecision('REJECTED')">Tolak</button>
        <button class="button primary" type="button" @click="confirmDecision('APPROVED')">Setujui</button>
      </div>
    </template>
    <ConfirmDialog ref="confirmation" :title="decision === 'APPROVED' ? 'Setujui RAB?' : 'Tolak RAB?'"
      :description="decision === 'APPROVED' ? 'Persetujuan berlaku untuk versi RAB yang sedang ditinjau.' : 'Admin dapat mengedit RAB ini dan mengajukannya kembali.'"
      :confirm-label="decision === 'APPROVED' ? 'Setujui' : 'Tolak'" :danger="decision === 'REJECTED'" :busy="busy" :error="error"
      @cancel="confirmation?.close()" @dismiss="confirmation?.close()" @confirm="decide">
      <label v-if="decision === 'REJECTED'" class="approval-reason">Alasan penolakan (opsional)<textarea v-model="reason" :disabled="busy" rows="3" maxlength="2000" /></label>
    </ConfirmDialog>
  </main>
</template>

<style scoped>
.approval-actions { display: flex; justify-content: flex-end; gap: 0.75rem; }
.approval-reason { margin-top: 0.85rem; text-align: start; }
</style>
