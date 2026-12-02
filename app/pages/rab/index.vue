<script setup lang="ts">
import { rabStatusLabels } from '#shared/rab'
definePageMeta({ middleware: 'admin', layout: 'workspace' })
useHead({ title: 'Daftar RAB' })

const route = useRoute()
const requestedPage = computed(() => route.query.page ?? undefined)
const { data, status, refresh } = await useFetch('/api/rab', { query: { page: requestedPage } })
const pageNumbers = computed(() => {
  if (!data.value) return []
  const { page, totalPages } = data.value
  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
  return Array.from({ length: Math.min(5, totalPages) }, (_, index) => start + index)
})

function pageLink(page: number) {
  return { path: '/rab', query: page === 1 ? {} : { page: String(page) } }
}
const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const deleting = ref('')
const deleteError = ref('')
const message = ref('')
const confirmDialog = useTemplateRef('confirmDialog')
const selected = ref<{ id: string, title: string, version: number }>()
const submitting = ref(false)
const submittingDialog = useTemplateRef('submittingDialog')
const saveMessage = computed(() => route.query.tersimpan === 'baru' ? 'Draf RAB berhasil dibuat.'
  : route.query.tersimpan === 'edit' ? 'Perubahan draf RAB berhasil disimpan.' : '')

function confirmDelete(entry: { id: string, title: string, version: number }) {
  if (deleting.value) return
  selected.value = entry
  confirmDialog.value?.showModal()
}

function confirmSubmit(entry: NonNullable<typeof data.value>['entries'][number]) {
  selected.value = entry
  submittingDialog.value?.showModal()
}

async function submitDraft() {
  const entry = selected.value
  if (!entry || submitting.value) return
  submitting.value = true
  deleteError.value = ''
  message.value = ''
  try {
    await $fetch(`/api/rab/${entry.id}/submit`, { method: 'POST', body: { version: entry.version } })
    message.value = 'RAB diajukan untuk review.'
    clearNuxtData(['home-rab', `draft:/rab/${entry.id}`])
  } catch {
    deleteError.value = 'RAB tidak dapat diajukan. Periksa status terbaru dan coba lagi.'
  } finally {
    submittingDialog.value?.close()
    await refresh()
    submitting.value = false
  }
}

async function deleteDraft() {
  const entry = selected.value
  if (!entry || deleting.value) return
  deleting.value = entry.id
  deleteError.value = ''
  message.value = ''
  try {
    await $fetch(`/api/rab/${entry.id}`, { method: 'DELETE', body: { version: entry.version } })
    message.value = 'Draf dihapus.'
    confirmDialog.value?.close()
    clearNuxtData(['home-rab', `draft:/rab/${entry.id}`])
    await refresh()
  } catch (error) {
    const code = (error as { statusCode?: number }).statusCode
    if (code === 404 || code === 409) {
      deleteError.value = code === 404 ? 'Draf sudah tidak tersedia.' : 'Draf sudah diubah. Periksa kembali sebelum menghapusnya.'
      await refresh()
    } else {
      deleteError.value = 'Draf gagal dihapus. Coba lagi.'
    }
    confirmDialog.value?.close()
  } finally {
    deleting.value = ''
  }
}
</script>

<template>
  <main id="main" class="shell workspace">
    <div class="page-heading">
      <div>
        <h1>Daftar RAB</h1>
        <p class="muted">Buat atau lanjutkan draf Rencana Anggaran Biaya Anda.</p>
      </div>
      <NewRabButton />
    </div>

    <p v-if="message || saveMessage" class="success" role="status">{{ message || saveMessage }}</p>
    <p v-if="deleteError" class="error" role="alert">{{ deleteError }}</p>
    <section aria-label="Draf RAB" :aria-busy="status === 'pending'">
      <p v-if="status === 'pending'" class="panel-line muted" role="status">Memuat draf…</p>
      <div v-else-if="status === 'error'" class="panel-line">
        <p class="error" role="alert">Draf tidak dapat dimuat.</p>
        <NuxtLink v-if="requestedPage" to="/rab">Kembali ke daftar RAB</NuxtLink>
        <button v-else class="button subtle" type="button" @click="refresh()">Coba lagi</button>
      </div>
      <div v-else-if="!data?.entries.length" class="empty">
        <h2>Belum ada draf</h2>
        <p class="muted">Draf yang disimpan akan muncul di sini.</p>
      </div>
      <template v-else>
        <div class="table-scroll">
          <table>
            <caption class="sr-only">Daftar draf RAB Anda</caption>
            <thead><tr><th scope="col">No.</th><th scope="col">Nama pekerjaan</th><th scope="col">Status</th><th scope="col">Terakhir disimpan (WIB)</th><th scope="col">Aksi</th></tr></thead>
            <tbody>
              <tr v-for="(entry, index) in data.entries" :key="entry.id">
                <td class="rab-row-number">{{ data.offset + index + 1 }}</td>
                <td>{{ entry.title || 'RAB tanpa judul' }}</td>
                <td><span class="draft-label">{{ rabStatusLabels[entry.status] }}</span></td>
                <td><time :datetime="entry.updatedAt">{{ date.format(new Date(entry.updatedAt)) }}</time></td>
                <td>
                  <div class="rab-table-actions">
                    <NuxtLink v-if="entry.status === 'DRAFT' || entry.status === 'REJECTED' || entry.status === 'REVISION'" class="button subtle" :to="`/rab/${entry.id}`" :aria-label="`Edit ${entry.title || 'RAB tanpa judul'}`">Edit</NuxtLink>
                    <NuxtLink v-else class="button subtle" :to="`/rab/${entry.id}`">Lihat</NuxtLink>
                    <button v-if="entry.status === 'DRAFT' || entry.status === 'REJECTED' || entry.status === 'REVISION'" class="button primary" type="button" :disabled="submitting" @click="confirmSubmit(entry)">{{ entry.status === 'DRAFT' ? 'Ajukan' : 'Ajukan Ulang' }}</button>
                    <button v-if="entry.status === 'DRAFT'" class="button remove error" type="button" :disabled="!!deleting"
                      :aria-label="`Hapus ${entry.title || 'RAB tanpa judul'}`" @click="confirmDelete(entry)">
                      {{ deleting === entry.id ? 'Menghapus…' : 'Hapus' }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="rab-pagination">
          <p class="muted" role="status">{{ data.offset + 1 }}–{{ data.offset + data.entries.length }} dari {{ data.total }} RAB</p>
          <nav class="pagination" aria-label="Halaman daftar RAB">
            <NuxtLink v-if="data.page > 1" class="button subtle page-arrow" :to="pageLink(data.page - 1)" aria-label="Halaman sebelumnya" no-prefetch>‹</NuxtLink>
            <button v-else class="button subtle page-arrow" type="button" aria-label="Halaman sebelumnya" disabled>‹</button>
            <template v-for="page in pageNumbers" :key="page">
              <span v-if="page === data.page" class="button primary" aria-current="page" :aria-label="`Halaman ${page}`">{{ page }}</span>
              <NuxtLink v-else class="button subtle" :to="pageLink(page)" :aria-label="`Halaman ${page}`" no-prefetch>{{ page }}</NuxtLink>
            </template>
            <NuxtLink v-if="data.page < data.totalPages" class="button subtle page-arrow" :to="pageLink(data.page + 1)" aria-label="Halaman berikutnya" no-prefetch>›</NuxtLink>
            <button v-else class="button subtle page-arrow" type="button" aria-label="Halaman berikutnya" disabled>›</button>
          </nav>
        </div>
      </template>
    </section>
    <ConfirmDialog ref="confirmDialog" title="Hapus draf RAB?" :description="`Draf “${selected?.title || 'RAB tanpa judul'}” dan rinciannya akan dihapus dan tidak dapat dikembalikan.`"
      confirm-label="Hapus" danger :busy="!!deleting" @cancel="confirmDialog?.close()" @dismiss="confirmDialog?.close()" @confirm="deleteDraft" />
    <ConfirmDialog ref="submittingDialog" title="Ajukan RAB?" description="Versi yang tersimpan akan dikirim ke Operasional dan Direksi. RAB tidak dapat diedit selama On Review."
      confirm-label="Ajukan" :busy="submitting" @cancel="submittingDialog?.close()" @dismiss="submittingDialog?.close()" @confirm="submitDraft" />
  </main>
</template>

<style scoped>
.rab-table-actions { display: flex; gap: 0.4rem; }
.rab-table-actions .error { color: #982a23; }
.rab-row-number { width: 1%; font-variant-numeric: tabular-nums; }
.rab-pagination { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.6rem; margin-top: 1rem; }
.rab-pagination p { font-size: 0.875rem; }
.rab-pagination .pagination { margin-top: 0; flex-wrap: wrap; justify-content: flex-start; gap: 0.35rem; }
.page-arrow { min-width: 2.75rem; padding-inline: 0.5rem; font-size: 1.25rem; line-height: 1; }
.rab-pagination [aria-current='page'] { cursor: default; }
[role='alert'], .success { margin-bottom: 0.6rem; }
</style>
