<script setup lang="ts">
definePageMeta({ layout: 'workspace', middleware: 'reviewer' })
useHead({ title: 'Persetujuan RAB' })
const route = useRoute()
const page = computed(() => route.query.page ?? undefined)
const { data, status, refresh } = await useFetch('/api/approval', { query: { page } })
const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
</script>

<template>
  <main id="main" class="shell workspace">
    <div class="page-heading"><div><h1>Persetujuan RAB</h1><p class="muted">Tinjau pengajuan yang menunggu keputusan.</p></div></div>
    <p v-if="route.query.hasil === 'setuju' || route.query.hasil === 'tolak'" class="success" role="status">RAB {{ route.query.hasil === 'setuju' ? 'disetujui' : 'ditolak' }}.</p>
    <p v-else-if="route.query.hasil === 'berubah'" class="error" role="alert">Keputusan tidak disimpan. Pengajuan sudah berubah atau diputuskan.</p>
    <p v-if="status === 'pending'" class="panel-line muted" role="status">Memuat pengajuan…</p>
    <div v-else-if="status === 'error'" class="panel-line"><p class="error" role="alert">Pengajuan tidak dapat dimuat.</p><button type="button" class="button subtle" @click="refresh()">Coba lagi</button></div>
    <p v-else-if="!data?.entries.length" class="empty muted">Tidak ada RAB yang menunggu review.</p>
    <template v-else>
      <div class="table-scroll">
        <table>
          <caption class="sr-only">Antrean persetujuan RAB</caption>
          <thead><tr><th scope="col">Pekerjaan</th><th scope="col">Pengaju</th><th scope="col">Diajukan (WIB)</th><th scope="col">Aksi</th></tr></thead>
          <tbody><tr v-for="entry in data.entries" :key="entry.draftId">
            <td><strong>{{ entry.draft.title || 'RAB tanpa judul' }}</strong><br v-if="entry.draft.location"><span class="muted">{{ entry.draft.location }}</span></td>
            <td>{{ entry.draft.creator.name }}</td>
            <td><time :datetime="entry.submittedAt">{{ date.format(new Date(entry.submittedAt)) }}</time></td>
            <td><NuxtLink class="button subtle" :to="`/persetujuan/${entry.draftId}`">Tinjau<span class="sr-only"> {{ entry.draft.title || 'RAB tanpa judul' }}</span></NuxtLink></td>
          </tr></tbody>
        </table>
      </div>
      <nav v-if="data.totalPages > 1" class="pagination" aria-label="Halaman persetujuan">
        <NuxtLink v-if="data.page > 1" class="button subtle" :to="{ query: { page: data.page - 1 } }" aria-label="Halaman sebelumnya">‹</NuxtLink>
        <span class="button subtle" aria-current="page">{{ data.page }} / {{ data.totalPages }}</span>
        <NuxtLink v-if="data.page < data.totalPages" class="button subtle" :to="{ query: { page: data.page + 1 } }" aria-label="Halaman berikutnya">›</NuxtLink>
      </nav>
    </template>
  </main>
</template>
