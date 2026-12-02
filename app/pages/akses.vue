<script setup lang="ts">
definePageMeta({ layout: 'workspace' })
useHead({ title: 'Akses' })
const { loggedIn, user } = useUserSession()
if (!loggedIn.value) await navigateTo('/login')
else if (user.value?.role === 'ADMIN') await navigateTo('/')
</script>

<template>
  <main id="main" class="shell workspace">
    <h1>Akses RAB</h1>
    <p class="muted">Pembuatan RAB tersedia untuk Admin. Pengajuan dapat ditinjau dari menu <NuxtLink to="/persetujuan">Persetujuan RAB</NuxtLink>.</p>
  </main>
</template>
