<script setup lang="ts">
import { emptyAmounts, emptyRabDraft, fixedVariableCosts, installations, maxRabItems, maxRabWorks, rabDraftSchema, rabSubtotal, rabTaxSummary, services, variableCosts, type InstallationCode, type RabDraftInput, type RabItemInput, type RabTransportItem, type ServiceCode } from '#shared/rab'
import { rabStatusLabels } from '#shared/rab'

definePageMeta({ middleware: 'admin', layout: 'workspace', key: route => route.path })

const route = useRoute()
const isNew = route.params.id === 'baru'
useHead({ title: isNew ? 'Buat RAB' : 'Edit draf RAB' })

const requestFetch = useRequestFetch()
const endpoint = `/api/rab/${encodeURIComponent(String(route.params.id))}` as const
const fetchDraft = () => requestFetch(endpoint)
const { data, status, refresh } = await useAsyncData<Awaited<ReturnType<typeof fetchDraft>>>(`draft:${route.path}`, async () =>
  isNew ? { ...emptyRabDraft(), ppn: '', id: '', version: 0, legacyPpn: '', status: 'DRAFT', lastDecision: null } : fetchDraft(),
)
const locked = computed(() => data.value?.status === 'ON_REVIEW' || data.value?.status === 'APPROVED')

type Installation = RabDraftInput['nidi'][number] & { key: number }
type Work = { key: number, code: ServiceCode, items: Installation[] }

let nextRow = 1
const info = reactive({ title: '', location: '', notes: '', ppn: '' })
const works = ref<Work[]>([])
const nidi = ref<Installation[]>([])
const variable = ref(emptyRabDraft().variable)
const transport = ref<(RabTransportItem & { key: number })[]>([])
const legacy = ref<(RabItemInput & { key: number })[]>([])
const version = ref(0)
const newDraftId = ref('')
const busy = ref(false)
const error = ref('')
const servicePicker = useTemplateRef<HTMLElement>('servicePicker')
const leaveDialog = useTemplateRef('leaveDialog')
const workDialog = useTemplateRef('workDialog')
const selectedWorkKey = ref<number>()
const transportDialog = useTemplateRef('transportDialog')
const selectedTransportKey = ref<number>()
let resolveLeave: ((result: boolean | { path: string, query: { tersimpan: string }, replace: boolean }) => void) | undefined
const dialogError = ref('')
const dialogMode = ref<'save' | 'leave'>('save')
const { loggedIn } = useUserSession()
const draftInput = computed<RabDraftInput>(() => ({ ...info, works: works.value, nidi: nidi.value, variable: variable.value, transport: transport.value, legacy: legacy.value }))
const snapshot = computed(() => JSON.stringify(draftInput.value))
const savedSnapshot = ref('')
const hasUnsavedChanges = computed(() => !!data.value && snapshot.value !== savedSnapshot.value)

watch(data, (draft) => {
  if (!draft) return
  Object.assign(info, { title: draft.title, notes: draft.notes, location: draft.location, ppn: draft.ppn ?? '' })
  works.value = draft.works.map(work => ({ key: nextRow++, code: work.code, items: work.items.map(item => ({ ...item, key: nextRow++ })) }))
  nidi.value = draft.nidi.map(item => ({ ...item, key: nextRow++ }))
  variable.value.IUPTLS = { ...draft.variable.IUPTLS }
  variable.value.SUKET_ESDM = { ...draft.variable.SUKET_ESDM }
  transport.value = draft.transport.map(item => ({ ...item, key: nextRow++ }))
  legacy.value = draft.legacy.map(item => ({ ...item, key: nextRow++ }))
  version.value = draft.version
  savedSnapshot.value = snapshot.value
}, { immediate: true })

const fixedItems = computed(() => works.value.flatMap(work => work.items))
const itemLimit = computed(() => fixedItems.value.length + nidi.value.length + legacy.value.length + Math.max(0, transport.value.length - 1) >= maxRabItems)
const transportLimit = computed(() => transport.value.length >= maxRabItems || (transport.value.length > 0 && itemLimit.value))

function addTransport() {
  if (transportLimit.value) return
  const key = nextRow++
  transport.value.push({ ...emptyAmounts(), name: '', remark: '', key })
  nextTick(() => document.getElementById(`transport-name-${key}`)?.focus())
}

function removeTransport(key: number) {
  selectedTransportKey.value = key
  transportDialog.value?.showModal()
}

function confirmRemoveTransport() {
  const index = transport.value.findIndex(item => item.key === selectedTransportKey.value)
  if (index < 0) return
  const next = transport.value[index + 1] ?? transport.value[index - 1]
  transportDialog.value?.close()
  transport.value.splice(index, 1)
  nextTick(() => document.getElementById(next ? `transport-name-${next.key}` : 'add-transport')?.focus())
}

function addWork(code: string) {
  if (works.value.length >= maxRabWorks || !Object.hasOwn(services, code)) return
  const service = code as ServiceCode
  works.value.push({ key: nextRow++, code: service, items: [] })
}

function removeWork(index: number) {
  const work = works.value[index]
  if (!work) return
  selectedWorkKey.value = work.key
  workDialog.value?.showModal()
}

function confirmRemoveWork() {
  const index = works.value.findIndex(work => work.key === selectedWorkKey.value)
  if (index < 0) return
  workDialog.value?.close()
  works.value.splice(index, 1)
  nextTick(() => servicePicker.value?.querySelector('input')?.focus())
}

function cancelRemoveWork() {
  workDialog.value?.close()
  const key = selectedWorkKey.value
  nextTick(() => document.getElementById(`work-${key}`)?.parentElement?.querySelector<HTMLButtonElement>('button')?.focus())
}

function addInstallation(items: Installation[], code: string) {
  if (itemLimit.value || !Object.hasOwn(installations, code)) return
  const installation = code as InstallationCode
  items.push({ key: nextRow++, code: installation, name: '', ...emptyAmounts() })
}

const variableItems = computed(() => [...nidi.value, variable.value.IUPTLS, variable.value.SUKET_ESDM, ...transport.value])
const allItems = computed(() => [...fixedItems.value, ...variableItems.value, ...legacy.value])
const subtotal = computed(() => rabSubtotal(allItems.value))
const taxSummary = computed(() => rabTaxSummary(allItems.value, info.ppn))
const savedLocation = { path: '/rab', query: { tersimpan: isNew ? 'baru' : 'edit' }, replace: true }

async function persistDraft() {
  if (busy.value) return
  const submittedSnapshot = snapshot.value
  const parsed = rabDraftSchema.safeParse(draftInput.value)
  error.value = ''
  if (!parsed.success) {
    error.value = 'Periksa isian RAB. Volume maksimal tiga desimal, harga satuan dalam Rupiah bulat, dan PPN 0–100% dengan maksimal dua desimal.'
    return
  }

  busy.value = true
  try {
    let id = data.value?.id
    if (isNew) {
      newDraftId.value ||= crypto.randomUUID()
      const result = await $fetch('/api/rab', { method: 'POST', body: { id: newDraftId.value, draft: parsed.data } })
      id = result.id
    } else {
      if (!id) return
      const result = await $fetch(`/api/rab/${id}`, { method: 'PUT', body: { version: version.value, draft: parsed.data } })
      version.value = result.version
    }
    savedSnapshot.value = submittedSnapshot
    clearNuxtData('home-rab')
    return id
  } catch (cause) {
    const status = (cause as { statusCode?: number }).statusCode
    if (status === 409) error.value = 'Draf sudah berubah. Salin isian Anda bila perlu, lalu buka ulang draf.'
    else if (status === 401 || status === 403) error.value = 'Sesi atau akses telah berubah. Masuk kembali untuk menyimpan.'
    else error.value = 'Draf gagal disimpan. Isian Anda masih ada; coba lagi.'
  } finally {
    busy.value = false
  }
}

function confirmSave() {
  const dialog = leaveDialog.value
  if (!dialog || busy.value || locked.value) return
  dialogMode.value = 'save'
  dialogError.value = ''
  dialog.showModal()
}

function warnBeforeUnload(event: BeforeUnloadEvent) {
  if (!hasUnsavedChanges.value) return
  event.preventDefault()
  event.returnValue = true
}

if (import.meta.client) {
  watch(hasUnsavedChanges, (dirty) => {
    if (dirty) window.addEventListener('beforeunload', warnBeforeUnload)
    else window.removeEventListener('beforeunload', warnBeforeUnload)
  }, { flush: 'sync' })
  onUnmounted(() => window.removeEventListener('beforeunload', warnBeforeUnload))
}

function confirmLeave() {
  const dialog = leaveDialog.value
  if (busy.value || resolveLeave) return false
  if (!loggedIn.value || !hasUnsavedChanges.value) return true
  if (!dialog) return false

  dialogMode.value = 'leave'
  dialogError.value = ''
  return new Promise<boolean | typeof savedLocation>((resolve) => {
    resolveLeave = resolve
    dialog.showModal()
  })
}

function cancelDialog() {
  if (busy.value) return
  leaveDialog.value?.close()
  const resolve = resolveLeave
  resolveLeave = undefined
  resolve?.(dialogMode.value === 'leave')
}

function dismissDialog() {
  if (busy.value) return
  leaveDialog.value?.close()
  const resolve = resolveLeave
  resolveLeave = undefined
  resolve?.(false)
}

async function saveAndLeave() {
  const id = await persistDraft()
  if (!id) {
    dialogError.value = error.value || 'Draf belum tersimpan.'
    return
  }
  leaveDialog.value?.close()
  const resolve = resolveLeave
  resolveLeave = undefined
  if (resolve) return resolve(savedLocation)
  if (dialogMode.value === 'save') await navigateTo(savedLocation, { replace: true })
}

onBeforeRouteLeave(confirmLeave)
onBeforeRouteUpdate((to, from) => to.path === from.path || confirmLeave())
</script>

<template>
  <main id="main" class="shell workspace editor">
    <NuxtLink class="back-link" to="/rab">‹ Daftar RAB</NuxtLink>
    <div class="page-heading">
      <div>
        <h1>{{ isNew ? 'Buat RAB' : locked ? 'Detail RAB' : 'Edit RAB' }}</h1>
        <p class="muted">{{ locked ? 'RAB ini hanya dapat dilihat.' : 'Simpan perubahan untuk dilanjutkan nanti.' }}</p>
      </div>
      <span v-if="data" class="draft-label">{{ rabStatusLabels[data.status] }}</span>
    </div>
    <p v-if="status === 'pending'" role="status" class="panel-line muted">Memuat draf…</p>
    <div v-else-if="!data" class="panel-line">
      <p class="error" role="alert">Draf tidak ditemukan atau tidak dapat dimuat.</p>
      <button class="button subtle" type="button" @click="refresh()">Coba lagi</button>
    </div>
    <form v-else method="post" @submit.prevent="confirmSave">
      <div v-if="data.lastDecision && (data.status === 'APPROVED' || data.status === 'REJECTED')" class="panel-line">
        <p>{{ rabStatusLabels[data.status] }} oleh {{ data.lastDecision.reviewer?.name }}.</p>
        <p v-if="data.lastDecision.reason">Alasan: {{ data.lastDecision.reason }}</p>
      </div>
      <fieldset :disabled="busy || locked" class="editor-fields">
        <section class="editor-section" aria-labelledby="work-title">
          <h2 id="work-title">Informasi pekerjaan</h2>
          <div class="form-stack">
            <label>Nama pekerjaan<input v-model="info.title" name="title" maxlength="160"></label>
            <label>Lokasi<input v-model="info.location" name="location" maxlength="160"></label>
            <label>Catatan<textarea v-model="info.notes" name="notes" rows="3" maxlength="2000" /></label>
          </div>
        </section>

        <section class="editor-section" aria-labelledby="fixed-title">
          <div class="section-heading">
            <div>
              <h2 id="fixed-title">A. Fixed Cost</h2>
              <p class="muted">Tambahkan layanan, lalu pilih rincian biaya untuk tiap layanan. Harga satuan dalam Rupiah, tanpa pemisah ribuan.</p>
            </div>
          </div>
          <div ref="servicePicker">
            <SearchablePicker label="Tambah jenis pekerjaan" :options="services" :disabled="works.length >= maxRabWorks" @choose="addWork" />
          </div>
          <p v-if="!works.length" class="rab-empty muted">Belum ada pekerjaan.</p>
          <p v-if="works.length >= maxRabWorks" class="rab-empty muted">Batas {{ maxRabWorks }} pekerjaan tercapai.</p>

          <section v-for="(work, index) in works" :key="work.key" class="rab-work" :aria-labelledby="`work-${work.key}`">
            <div class="rab-work-header">
              <h3 :id="`work-${work.key}`">{{ index + 1 }}. {{ services[work.code] }}</h3>
              <button class="button remove" type="button" :aria-label="`Hapus pekerjaan ${index + 1} beserta rinciannya`" @click="removeWork(index)">Hapus pekerjaan</button>
            </div>
            <SearchablePicker :label="`Tambah rincian pekerjaan ${index + 1}`" :options="installations" :disabled="itemLimit" @choose="addInstallation(work.items, $event)" />
            <p v-if="!work.items.length" class="rab-empty muted">Belum ada rincian biaya.</p>
            <RabInstallationRows v-model="work.items" :context="`pekerjaan ${index + 1}`" />
          </section>
          <div class="subtotal"><span>Subtotal Fixed Cost</span><output aria-live="off">{{ rabSubtotal(fixedItems) }}</output></div>
        </section>

        <section class="editor-section" aria-labelledby="variable-title">
          <div class="section-heading"><h2 id="variable-title">B. Variable Cost</h2></div>
          <div class="rab-work">
            <h3>1. Biaya Pengurusan NIDI</h3>
            <SearchablePicker label="Tambah rincian NIDI" :options="installations" :disabled="itemLimit" @choose="addInstallation(nidi, $event)" />
            <p v-if="!nidi.length" class="rab-empty muted">Belum ada rincian NIDI.</p>
            <RabInstallationRows v-model="nidi" context="NIDI" />
          </div>
          <p class="rab-empty muted">Biaya berikut opsional. Kosongkan jika tidak diperlukan.</p>
          <RabCostRow v-model="variable.IUPTLS" :label="`2. ${fixedVariableCosts.IUPTLS}`" />
          <RabCostRow v-model="variable.SUKET_ESDM" :label="`3. ${fixedVariableCosts.SUKET_ESDM}`" />
          <section class="rab-work" aria-labelledby="transport-title">
            <div class="subtotal rab-transport-heading"><h3 id="transport-title">4. {{ variableCosts.TRANSPORT }}</h3><output aria-live="off">{{ rabSubtotal(transport) }}</output></div>
            <p v-if="!transport.length" class="rab-empty muted">Belum ada rincian transportasi dan akomodasi.</p>
            <RabCostRow v-for="(item, index) in transport" :key="item.key" v-model="transport[index]!" :label="`Rincian ${index + 1}`" hide-unit>
              <template #description><label class="rab-item-description">Uraian<input :id="`transport-name-${item.key}`" v-model="item.name" maxlength="200"></label><p v-if="item.unit" class="muted">Satuan sebelumnya: {{ item.unit }}</p></template>
              <template #remark><label class="rab-transport-remark">Keterangan (opsional)<input v-model="item.remark" maxlength="200"></label></template>
              <template #actions><button v-if="!locked" class="button remove" type="button" :aria-label="`Hapus rincian transportasi ${index + 1}`" @click="removeTransport(item.key)">Hapus</button></template>
            </RabCostRow>
            <button v-if="!locked" id="add-transport" class="button subtle rab-transport-add" type="button" :disabled="transportLimit" @click="addTransport">Tambah rincian transportasi</button>
          </section>
          <div class="subtotal"><span>Subtotal Variable Cost</span><output aria-live="off">{{ rabSubtotal(variableItems) }}</output></div>
        </section>

        <section v-if="legacy.length" class="editor-section" aria-labelledby="legacy-title">
          <div class="section-heading"><div><h2 id="legacy-title">Rincian draf lama</h2><p class="muted">Rincian sebelum ada pengelompokan Fixed Cost dan Variable Cost.</p></div></div>
          <RabCostRow v-for="(item, index) in legacy" :key="item.key" v-model="legacy[index]!" :label="`Rincian lama ${index + 1}`">
            <template #description><label class="rab-item-description">Uraian<input v-model="item.name" maxlength="200"></label></template>
          </RabCostRow>
        </section>
        <p v-if="itemLimit" class="rab-empty muted">Batas {{ maxRabItems }} rincian dinamis tercapai.</p>
        <section class="editor-section rab-grand-total" aria-labelledby="rab-summary-title">
          <h2 id="rab-summary-title">Ringkasan biaya</h2>
          <div class="subtotal"><span>Subtotal</span><output aria-live="off">{{ subtotal }}</output></div>
          <label class="rab-tax">PPN (%)<input v-model.trim="info.ppn" name="ppn" inputmode="decimal" pattern="(100([.,]0{1,2})?|[0-9]{1,2}([.,][0-9]{1,2})?)" maxlength="6" title="Persentase dari 0 sampai 100, maksimal dua desimal" aria-describedby="ppn-help"></label>
          <p id="ppn-help" class="muted">Isi persentase PPN, atau kosongkan jika tidak diperlukan.</p>
          <p v-if="data.legacyPpn" class="legacy-tax-warning">Draf ini memiliki nominal PPN lama Rp {{ new Intl.NumberFormat('id-ID').format(BigInt(data.legacyPpn)) }}. Nominal lama tidak dimasukkan ke total; isi ulang persentase PPN yang sesuai.</p>
          <div class="subtotal"><span>Nilai PPN</span><output aria-live="off">{{ taxSummary?.tax ?? '—' }}</output></div>
          <div class="subtotal"><strong>Jumlah Total</strong><output aria-live="off">{{ taxSummary?.total ?? '—' }}</output></div>
        </section>
        <div v-if="!locked" class="save-bar">
          <div aria-live="polite">
            <p v-if="error" class="error">{{ error }}</p>
          </div>
          <button class="button primary" type="submit" :disabled="busy">{{ busy ? 'Menyimpan…' : 'Simpan Draf' }}</button>
        </div>
      </fieldset>
    </form>
    <ConfirmDialog ref="leaveDialog" title="Simpan perubahan RAB?"
      :description="dialogMode === 'leave' ? 'Ada perubahan yang belum disimpan. Simpan draf sebelum keluar?' : 'Draf akan disimpan, lalu Anda kembali ke Daftar RAB.'"
      :cancel-label="dialogMode === 'leave' ? 'Keluar tanpa simpan' : 'Batal'" confirm-label="Simpan Draf"
      :busy="busy" :error="dialogError" @cancel="cancelDialog" @dismiss="dismissDialog" @confirm="saveAndLeave" />
    <ConfirmDialog ref="workDialog" title="Hapus pekerjaan?" description="Pekerjaan ini beserta seluruh rincian Fixed Cost-nya akan dihapus dari draf."
      confirm-label="Hapus" danger @cancel="cancelRemoveWork" @dismiss="cancelRemoveWork" @confirm="confirmRemoveWork" />
    <ConfirmDialog ref="transportDialog" title="Hapus rincian transportasi?" description="Rincian ini akan dihapus dari draf dan total transportasi dihitung ulang."
      confirm-label="Hapus" danger @cancel="transportDialog?.close()" @dismiss="transportDialog?.close()" @confirm="confirmRemoveTransport" />
  </main>
</template>
