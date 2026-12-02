<script setup lang="ts">
import { rabStatusLabels } from '#shared/rab'

definePageMeta({ layout: 'workspace', middleware: 'admin', key: route => route.path })
useHead({ title: 'Riwayat Penawaran' })
const route = useRoute()
const id = encodeURIComponent(String(route.params.id))
const page = computed(() => route.query.page ?? undefined)
const { data, status, refresh } = await useFetch(`/api/penawaran/rab/${id}`, { query: { page } })
const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' })
const revision = useTemplateRef('revision')
const busy = ref(false)
const error = ref('')

async function revise() {
  if (!data.value || busy.value) return
  busy.value = true
  error.value = ''
  try {
    await $fetch(`/api/rab/${id}/revise`, { method: 'POST', body: { version: data.value.rab.version } })
    clearNuxtData(['home-rab', `draft:/rab/${id}`])
    revision.value?.close()
    await navigateTo(`/rab/${id}`)
  } catch {
    error.value = 'RAB tidak dapat dibuka untuk revisi. Muat ulang bila statusnya sudah berubah.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main id="main" class="shell workspace">
    <NuxtLink to="/penawaran" class="back-link">‹ Penawaran Harga</NuxtLink>
    <div class="page-heading"><div><h1>Riwayat Penawaran</h1><p v-if="data" class="muted">{{ data.rab.title || 'RAB tanpa judul' }} · {{ rabStatusLabels[data.rab.status] }}</p></div>
      <div v-if="data?.rab.status === 'APPROVED'" class="offer-actions">
        <button type="button" class="button subtle" @click="revision?.showModal()">Revisi RAB</button>
        <NuxtLink class="button primary" :to="`/penawaran/rab/${id}/surat`">Buat Penawaran</NuxtLink>
      </div>
    </div>
    <p v-if="route.query.terbit === '1'" class="success" role="status">PDF penawaran berhasil diterbitkan.</p>
    <p v-if="status === 'pending'" class="panel-line muted" role="status">Memuat riwayat…</p>
    <div v-else-if="status === 'error'" class="panel-line">
      <p class="error" role="alert">Riwayat tidak dapat dimuat.</p><button type="button" class="button subtle" @click="refresh()">Coba lagi</button>
    </div>
    <p v-else-if="!data?.offers.length" class="empty muted">Belum ada surat penawaran untuk RAB ini.</p>
    <template v-else>
      <div class="table-scroll"><table>
        <caption class="sr-only">Riwayat surat penawaran RAB</caption>
        <thead><tr><th scope="col">Nomor surat</th><th scope="col">Versi RAB</th><th scope="col">Tanggal terbit</th><th scope="col">Aksi</th></tr></thead>
        <tbody><tr v-for="offer in data.offers" :key="offer.id">
          <td>{{ offer.number || 'Draf' }}<small v-if="offer.replacesId" class="offer-correction muted">Koreksi surat</small></td><td>{{ offer.rabVersion }}</td>
          <td>{{ offer.issuedAt ? date.format(new Date(offer.issuedAt)) : '—' }}</td>
          <td><div class="offer-actions">
            <template v-if="offer.issuedAt">
              <a :href="`/api/penawaran/${offer.id}/pdf`" target="_blank" rel="noopener" class="button subtle">Lihat PDF</a>
              <a :href="`/api/penawaran/${offer.id}/pdf?download=1`" class="button subtle">Unduh</a>
              <NuxtLink v-if="data.rab.status === 'APPROVED' && data.rab.version === offer.rabVersion" :to="{ path: `/penawaran/rab/${id}/surat`, query: { koreksi: offer.id } }" class="button subtle">Koreksi</NuxtLink>
            </template>
            <NuxtLink v-else :to="{ path: `/penawaran/rab/${id}/surat`, query: { draf: offer.id } }" class="button subtle">{{ data.rab.status === 'APPROVED' && data.rab.version === offer.rabVersion ? 'Lanjutkan draf' : 'Lihat draf' }}</NuxtLink>
          </div></td>
        </tr></tbody>
      </table></div>
      <OfferPagination :page="data.page" :total-pages="data.totalPages" />
    </template>
    <ConfirmDialog ref="revision" title="Buka revisi RAB?" description="RAB perlu disetujui kembali sebelum surat baru dapat diterbitkan. Surat yang sudah terbit tetap tersimpan."
      confirm-label="Revisi RAB" :busy="busy" :error="error" @cancel="revision?.close()" @dismiss="revision?.close()" @confirm="revise" />
  </main>
</template>

<style scoped>
.offer-actions { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.offer-correction { display: block; margin-top: 0.2rem; }
.success { margin-bottom: 0.75rem; }
</style>
