<script setup lang="ts">
defineProps<{ page: number, totalPages: number }>()
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="Halaman penawaran">
    <NuxtLink v-if="page > 1" class="button subtle" :to="{ query: { page: page - 1 } }" aria-label="Halaman sebelumnya">‹</NuxtLink>
    <span class="button subtle" aria-current="page">{{ page }} / {{ totalPages }}</span>
    <NuxtLink v-if="page < totalPages" class="button subtle" :to="{ query: { page: page + 1 } }" aria-label="Halaman berikutnya">›</NuxtLink>
  </nav>
</template>
