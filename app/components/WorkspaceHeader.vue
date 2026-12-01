<script setup lang="ts">
import { roleLabels } from '#shared/auth'

const { user, clear } = useUserSession()
const busy = ref(false)
const error = ref(false)

async function signOut() {
  if (busy.value) return
  busy.value = true
  error.value = false
  try {
    await clear()
    clearNuxtData()
    await navigateTo('/login')
  } catch {
    error.value = true
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <a class="skip-link" href="#main">Lewati ke konten</a>
  <header class="masthead">
    <div class="shell masthead-inner">
      <NuxtLink class="brand" to="/">
        <span class="wordmark">PITM</span>
        <span>Pengelolaan Pekerjaan</span>
      </NuxtLink>
      <div v-if="user" class="account">
        <slot />
        <span class="account-name">{{ user.name }} <small>{{ roleLabels[user.role] }}</small></span>
        <button class="button subtle" :disabled="busy" @click="signOut">{{ busy ? 'Keluar…' : 'Keluar' }}</button>
      </div>
    </div>
  </header>
  <p v-if="error" class="shell error" role="alert">Gagal keluar. Coba lagi.</p>
</template>
