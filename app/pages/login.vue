<script setup lang="ts">
useHead({ title: 'Masuk' })

const { loggedIn, fetch: refreshSession } = useUserSession()
const email = ref('')
const password = ref('')
const busy = ref(false)
const error = ref('')

if (loggedIn.value) await navigateTo('/')

async function login() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
    await refreshSession()
    if (!loggedIn.value) {
      error.value = 'Sesi tidak dapat dibuka. Pastikan kuki diaktifkan.'
      return
    }
    password.value = ''
    await navigateTo('/')
  } catch (cause) {
    const status = (cause as { statusCode?: number }).statusCode
    if (status === 401) error.value = 'Email atau kata sandi salah.'
    else if (status === 429) error.value = 'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.'
    else error.value = 'Gagal masuk. Periksa isian dan coba lagi.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="login-layout">
    <aside class="login-panel" aria-label="PITM">
      <span class="wordmark">PITM</span>
      <div class="login-identity">
        <p class="login-heading">Pengelolaan <br>Pekerjaan</p>
        <p>Aplikasi internal untuk menyusun Rencana Anggaran Biaya.</p>
      </div>
    </aside>
    <section class="login-sheet" aria-labelledby="login-title">
      <h1 id="login-title">Masuk</h1>
      <p class="muted">Gunakan akun internal yang diberikan kepada Anda.</p>
      <form class="form-stack" method="post" @submit.prevent="login">
        <label>Email<input v-model.trim="email" type="email" name="email" autocomplete="username" required maxlength="254"></label>
        <label>Kata sandi<input v-model="password" type="password" name="password" autocomplete="current-password" required maxlength="128"></label>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="button primary" type="submit" :disabled="busy">{{ busy ? 'Sedang masuk…' : 'Masuk' }}</button>
      </form>
    </section>
  </main>
</template>
