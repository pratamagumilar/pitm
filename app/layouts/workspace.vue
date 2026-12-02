<script setup lang="ts">
const route = useRoute()
const { user } = useUserSession()
const menuOpen = ref(false)
const menuButton = useTemplateRef<HTMLButtonElement>('menuButton')
const sidebar = useTemplateRef<HTMLElement>('sidebar')
const rabActive = computed(() => route.path === '/rab' || route.path.startsWith('/rab/'))

watch(() => route.path, () => { menuOpen.value = false })

function closeMenu() {
  if (!menuOpen.value) return
  menuOpen.value = false
  menuButton.value?.focus()
}

async function toggleMenu() {
  if (menuOpen.value) return closeMenu()
  menuOpen.value = true
  await nextTick()
  sidebar.value?.querySelector<HTMLElement>('a')?.focus()
}
</script>

<template>
  <div class="workspace-frame" @keydown.esc="closeMenu">
    <WorkspaceHeader>
      <button
        ref="menuButton"
        class="button subtle menu-toggle"
        type="button"
        aria-controls="workspace-nav"
        :aria-expanded="menuOpen"
        @click="toggleMenu"
      >{{ menuOpen ? 'Tutup menu' : 'Menu' }}</button>
    </WorkspaceHeader>
    <div class="workspace-grid">
      <aside id="workspace-nav" ref="sidebar" class="workspace-sidebar" :class="{ 'menu-open': menuOpen }">
        <nav aria-label="Menu utama">
          <p class="nav-heading">Ruang kerja</p>
          <ul>
            <li><NuxtLink to="/" class="nav-item" :class="{ 'is-current': route.path === '/' }" @click="menuOpen = false">Beranda</NuxtLink></li>
            <li v-if="user?.role === 'ADMIN'">
              <NuxtLink to="/rab" class="nav-item" :class="{ 'is-current': rabActive }" @click="menuOpen = false">Daftar RAB</NuxtLink>
            </li>
            <li v-if="user?.role === 'ADMIN'">
              <NuxtLink to="/penawaran" class="nav-item" :class="{ 'is-current': route.path.startsWith('/penawaran') }" @click="menuOpen = false">Penawaran Harga</NuxtLink>
            </li>
            <li v-if="user?.role === 'OPERASIONAL' || user?.role === 'DIREKSI'">
              <NuxtLink to="/persetujuan" class="nav-item" :class="{ 'is-current': route.path.startsWith('/persetujuan') }" @click="menuOpen = false">Persetujuan RAB</NuxtLink>
            </li>
          </ul>
        </nav>
      </aside>
      <div class="workspace-content"><slot /></div>
    </div>
  </div>
</template>
