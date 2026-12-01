<script setup lang="ts">
definePageMeta({ layout: 'workspace' })
useHead({ title: 'Beranda' })

const { loggedIn, user } = useUserSession()
if (!loggedIn.value) await navigateTo('/login')

const admin = computed(() => user.value?.role === 'ADMIN')
const drafts = admin.value ? await useFetch('/api/rab', { key: 'home-rab' }) : null
const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
</script>

<template>
  <main id="main" class="shell workspace home">
    <section class="home-intro" aria-labelledby="home-title">
      <div>
        <h1 id="home-title">Beranda</h1>
        <p v-if="admin">Buat RAB baru atau lanjutkan draf yang sudah disimpan.</p>
        <p v-else>Ruang kerja internal untuk pengelolaan Rencana Anggaran Biaya.</p>
      </div>
      <NewRabButton v-if="admin" />
    </section>

    <div class="home-grid" :class="{ 'home-single': !drafts }">
      <section v-if="drafts" class="home-panel" aria-labelledby="recent-title" :aria-busy="drafts.status.value === 'pending'">
        <div class="home-panel-header">
          <h2 id="recent-title">Draf RAB terbaru</h2>
          <NuxtLink to="/rab">Lihat semua</NuxtLink>
        </div>
        <p v-if="drafts.status.value === 'pending'" class="home-panel-body muted" role="status">Memuat draf…</p>
        <div v-else-if="drafts.status.value === 'error'" class="home-panel-body">
          <p class="error" role="alert">Draf tidak dapat dimuat.</p>
          <button class="button subtle" type="button" @click="drafts.refresh()">Coba lagi</button>
        </div>
        <p v-else-if="!drafts.data.value?.entries.length" class="home-panel-body muted">Belum ada draf. Draf baru akan muncul di sini setelah disimpan.</p>
        <ul v-else class="recent-drafts">
          <li v-for="entry in drafts.data.value.entries.slice(0, 5)" :key="entry.id">
            <NuxtLink class="entry-name" :to="`/rab/${entry.id}`">{{ entry.title || 'RAB tanpa judul' }}</NuxtLink>
            <time :datetime="entry.updatedAt">{{ date.format(new Date(entry.updatedAt)) }} WIB</time>
          </li>
        </ul>
      </section>

      <section class="home-panel" aria-labelledby="workflow-title">
        <div class="home-panel-header"><h2 id="workflow-title">Alur RAB</h2></div>
        <ol class="workflow-steps">
          <li><div><strong>Pembuatan draf</strong><p>Admin dapat membuat dan menyimpan draf RAB.</p></div></li>
          <li><div><strong>Persetujuan RAB</strong><p>Belum tersedia.</p></div></li>
          <li><div><strong>Penawaran Harga</strong><p>Belum tersedia.</p></div></li>
        </ol>
      </section>
    </div>
  </main>
</template>
