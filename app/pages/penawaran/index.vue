<script setup lang="ts">
import { rabStatusLabels } from '#shared/rab'

definePageMeta({ layout: 'workspace', middleware: 'admin' })
useHead({ title: 'Penawaran Harga' })
const route = useRoute()
const page = computed(() => route.query.page ?? undefined)
const { data, status, refresh } = await useFetch('/api/penawaran', { query: { page } })
</script>

<template>
  <main id="main" class="shell workspace">
    <div class="page-heading"><div><h1>Penawaran Harga</h1><p class="muted">Pilih RAB yang disetujui untuk membuat surat atau membuka riwayatnya.</p></div></div>
    <p v-if="status === 'pending'" class="panel-line muted" role="status">Memuat RAB…</p>
    <div v-else-if="status === 'error'" class="panel-line">
      <p class="error" role="alert">Daftar tidak dapat dimuat.</p><button type="button" class="button subtle" @click="refresh()">Coba lagi</button>
    </div>
    <p v-else-if="!data?.entries.length" class="empty muted">Belum ada RAB yang disetujui atau memiliki penawaran.</p>
    <template v-else>
      <div class="table-scroll"><table>
        <caption class="sr-only">RAB untuk penawaran</caption>
        <thead><tr><th scope="col">Pekerjaan</th><th scope="col">Lokasi</th><th scope="col">Status RAB</th><th scope="col">Aksi</th></tr></thead>
        <tbody><tr v-for="rab in data.entries" :key="rab.id">
          <td>{{ rab.title || 'RAB tanpa judul' }}</td><td>{{ rab.location || '—' }}</td><td><span class="draft-label">{{ rabStatusLabels[rab.status] }}</span></td>
          <td><NuxtLink class="button subtle" :to="`/penawaran/rab/${rab.id}`">Buka penawaran</NuxtLink></td>
        </tr></tbody>
      </table></div>
      <OfferPagination :page="data.page" :total-pages="data.totalPages" />
    </template>
  </main>
</template>
