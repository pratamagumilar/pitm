<script setup lang="ts">
import { initialOffer, offerContentSchema, offerDpPattern, offerPaymentTerms } from '#shared/offer'

definePageMeta({ layout: 'workspace', middleware: 'admin', key: route => route.fullPath })
useHead({ title: 'Draf Penawaran' })
const route = useRoute()
const rabId = String(route.params.id)
const path = `/penawaran/rab/${encodeURIComponent(rabId)}`
const endpoint = `/api${path}` as `/api/penawaran/rab/${string}`
const draftId = typeof route.query.draf === 'string' ? route.query.draf : undefined
const correctionId = typeof route.query.koreksi === 'string' ? route.query.koreksi : undefined
const existingId = draftId ?? correctionId
const requestFetch = useRequestFetch()
const { data, status, refresh } = await useAsyncData(`offer:${route.fullPath}`, async () => {
  const result = await requestFetch(endpoint)
  const existing = existingId ? await requestFetch(`/api/penawaran/${encodeURIComponent(existingId)}` as const) : null
  if (existing && (existing.draftId !== rabId || (draftId && existing.issuedAt) || (correctionId && !existing.issuedAt))) {
    throw createError({ statusCode: 404, message: 'Surat penawaran tidak ditemukan.' })
  }
  return { rab: result.rab, existing }
})

const content = reactive({ ...initialOffer })
const saved = ref('')
const pendingId = ref('')
const busy = ref(false)
const error = ref('')
const dialog = useTemplateRef('dialog')
const action = ref<'save' | 'issue' | 'leave'>('save')
const { loggedIn } = useUserSession()
let finishLeave: ((allowed: boolean) => void) | undefined
const dirty = computed(() => JSON.stringify(content) !== saved.value)
const sourceVersion = computed(() => data.value?.existing?.rabVersion ?? data.value?.rab.version)
const editable = computed(() => data.value?.rab.status === 'APPROVED' && sourceVersion.value === data.value.rab.version)
const paymentTerms = computed(() => offerPaymentTerms(content.dpPercent))
const previewFrame = useTemplateRef<HTMLIFrameElement>('previewFrame')
const previewFailed = ref(false)
let previewFields: NodeListOf<HTMLElement> | undefined
const previewUrl = computed(() => {
  if (!data.value) return ''
  if (draftId && data.value.existing) return `/api/penawaran/${draftId}/preview?v=${data.value.existing.version}`
  if (!sourceVersion.value || (!editable.value && !correctionId)) return ''
  const query = new URLSearchParams({ version: String(sourceVersion.value) })
  if (correctionId) query.set('koreksi', correctionId)
  return `${endpoint}/preview?${query}`
})

function updatePreview() {
  if (!previewFields) return
  const fields = { ...content, ...paymentTerms.value }
  for (const node of previewFields) {
    const key = node.dataset.offerField as keyof typeof fields
    const text = fields[key]?.trim() || node.dataset.fallback || ''
    if (node.textContent !== text) node.textContent = text
  }
}

function loadPreview() {
  const document = previewFrame.value?.contentDocument
  previewFields = document?.querySelectorAll<HTMLElement>('[data-offer-field]')
  previewFailed.value = !previewFields?.length
  updatePreview()
}

watch(data, (result) => {
  if (!result) return
  Object.assign(content, result.existing ? offerContentSchema.parse(result.existing.content) : initialOffer)
  saved.value = JSON.stringify(content)
}, { immediate: true })

function warnBeforeUnload(event: BeforeUnloadEvent) {
  event.preventDefault()
  event.returnValue = true
}

if (import.meta.client) {
  // The server-rendered iframe may finish loading before Vue hydrates its load listener.
  onMounted(() => {
    if (previewFrame.value?.contentDocument?.querySelector('[data-offer-field]')) loadPreview()
  })
  watch(content, (_content, _previous, onCleanup) => {
    if (!previewFields?.length) return
    const timer = window.setTimeout(updatePreview, 400)
    onCleanup(() => window.clearTimeout(timer))
  })
  watch(dirty, (changed) => {
    if (changed) window.addEventListener('beforeunload', warnBeforeUnload)
    else window.removeEventListener('beforeunload', warnBeforeUnload)
  }, { flush: 'sync' })
  onUnmounted(() => window.removeEventListener('beforeunload', warnBeforeUnload))
}

function confirmLeave() {
  if (busy.value) return false
  if (!loggedIn.value || !data.value || !dirty.value) return true
  if (finishLeave || !dialog.value) return false
  return new Promise<boolean>((resolve) => {
    finishLeave = resolve
    confirm('leave')
  })
}

onBeforeRouteLeave(confirmLeave)
onBeforeRouteUpdate(confirmLeave)

function confirm(value: typeof action.value) {
  action.value = value
  error.value = ''
  dialog.value?.showModal()
}

function closeDialog(leave = false) {
  dialog.value?.close()
  finishLeave?.(leave)
  finishLeave = undefined
}

async function perform() {
  if (action.value === 'leave') return closeDialog(true)
  if (!data.value || !editable.value || !sourceVersion.value || busy.value) return
  busy.value = true
  error.value = ''
  try {
    let target = path
    let query: Record<string, string> = { terbit: '1' }
    if (action.value === 'issue') {
      if (!draftId || !data.value.existing || dirty.value) return
      await $fetch(`/api/penawaran/${draftId}/issue`, { method: 'POST', body: { version: data.value.existing.version } })
    } else {
      pendingId.value ||= crypto.randomUUID()
      const result = await $fetch(endpoint, { method: 'POST', body: {
        id: draftId ?? pendingId.value, rabVersion: sourceVersion.value,
        version: draftId ? data.value.existing?.version : 0, replacesId: correctionId, content: { ...content },
      } })
      saved.value = JSON.stringify(content)
      target = `${path}/surat`
      query = { draf: result.id, simpan: String(result.version) }
    }
    dialog.value?.close()
    busy.value = false
    await navigateTo({ path: target, query }, { replace: true })
  } catch (cause) {
    const code = (cause as { statusCode?: number }).statusCode
    if (code === 422) error.value = 'Lengkapi penerima, alamat, dan nama penandatangan sebelum menerbitkan.'
    else if (code === 409) error.value = 'Draf atau versi RAB sudah berubah. Buka kembali dari Riwayat Penawaran.'
    else error.value = 'Aksi gagal. Isian masih tersedia; coba lagi.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main id="main" class="shell workspace">
    <NuxtLink :to="path" class="back-link">‹ Riwayat Penawaran</NuxtLink>
    <div class="page-heading"><div><h1>{{ correctionId ? 'Koreksi Surat Penawaran' : 'Draf Penawaran' }}</h1><p v-if="data" class="muted">{{ data.rab.title || 'RAB tanpa judul' }} · Versi {{ sourceVersion }}</p></div></div>
    <p v-if="status === 'pending'" class="panel-line muted" role="status">Memuat penawaran…</p>
    <div v-else-if="!data" class="panel-line"><p class="error" role="alert">Penawaran tidak dapat dimuat.</p><button class="button subtle" type="button" @click="refresh()">Coba lagi</button></div>
    <template v-else>
      <p v-if="!editable" class="panel-line muted">Versi sumber bukan versi RAB yang saat ini disetujui. Surat ini hanya dapat dilihat.</p>
      <p v-else-if="route.query.simpan" class="offer-saved success" role="status">Draf disimpan. Pratinjau sudah diperbarui.</p>
      <div class="offer-editor">
        <form class="editor-section" method="post" @submit.prevent="confirm('save')">
          <h2>Isi surat</h2>
          <fieldset class="editor-fields form-stack" :disabled="!editable || busy">
            <label>Penerima<input v-model="content.recipient" maxlength="240"></label>
            <label>Alamat penerima<textarea v-model="content.address" maxlength="1500" rows="3" /></label>
            <label>Pemilik instalasi<input v-model="content.owner" maxlength="240"></label>
            <label>Redaksi pembuka<textarea v-model="content.opening" maxlength="3500" rows="3" /></label>
            <label>Redaksi penutup<textarea v-model="content.closing" maxlength="3500" rows="4" /></label>
            <label>Nama penandatangan<input v-model="content.signer" maxlength="180"></label>
            <label>Jabatan penandatangan<input v-model="content.signerTitle" maxlength="180"></label>
            <label>DP (%)<input id="offer-dp" v-model.trim="content.dpPercent" inputmode="decimal" :pattern="offerDpPattern" maxlength="6" required aria-describedby="offer-dp-help"></label>
            <p id="offer-dp-help" class="muted">Isi 0–100 dengan maksimal dua desimal. Pelunasan otomatis: <output for="offer-dp">{{ paymentTerms.balance }}</output>.</p>
            <button v-if="editable" class="button subtle" type="submit">Simpan Draf</button>
          </fieldset>
        </form>
        <section class="editor-section">
          <h2>Pratinjau surat</h2>
          <p class="muted">Lokasi, rincian pekerjaan, harga, dan PPN mengikuti versi RAB sumber. Nomor surat ditetapkan saat terbit.</p>
          <iframe v-if="previewUrl" ref="previewFrame" :src="previewUrl" title="Pratinjau surat penawaran" sandbox="allow-same-origin" class="offer-preview" @load="loadPreview" />
          <p v-else class="offer-preview-note muted">Pratinjau tersedia untuk versi RAB yang disetujui.</p>
          <p v-if="previewFailed" class="offer-preview-note error" role="alert">Pratinjau gagal dimuat. Isian surat tetap tersedia.</p>
          <p v-if="editable && (!draftId || dirty)" class="offer-preview-note muted">Simpan draf sebelum menerbitkan PDF.</p>
          <div v-if="editable && draftId" class="offer-issue">
            <button class="button primary" type="button" :disabled="busy || dirty" @click="confirm('issue')">Terbitkan PDF</button>
          </div>
        </section>
      </div>
    </template>
    <ConfirmDialog ref="dialog" :title="action === 'issue' ? 'Terbitkan surat?' : action === 'leave' ? 'Keluar dari penawaran?' : 'Simpan draf penawaran?'"
      :description="action === 'issue' ? 'Surat akan mendapat nomor dan tersimpan di riwayat. PDF terbit tidak dapat diubah.' : action === 'leave' ? 'Perubahan yang belum disimpan akan hilang.' : 'Isi surat ini akan disimpan sebagai draf.'"
      :confirm-label="action === 'issue' ? 'Terbitkan PDF' : action === 'leave' ? 'Keluar tanpa simpan' : 'Simpan Draf'" :danger="action === 'leave'" :busy="busy" :error="error"
      @cancel="closeDialog()" @dismiss="closeDialog()" @confirm="perform" />
  </main>
</template>

<style scoped>
.offer-editor { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 1rem; align-items: start; }
.offer-preview { display: block; width: 100%; min-height: 38rem; border: 1px solid var(--line); margin-top: 1rem; background: white; }
.offer-saved, .offer-preview-note, .offer-issue { margin-block: 0.75rem; }
.offer-issue { text-align: end; }
@media (max-width: 68rem) { .offer-editor { grid-template-columns: minmax(0, 1fr); } }
</style>
