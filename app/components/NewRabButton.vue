<script setup lang="ts">
const chooser = useTemplateRef<HTMLDialogElement>('chooser')
const titleId = useId()
</script>

<template>
  <button class="button primary" type="button" @click="chooser?.showModal()">Buat Baru</button>
  <dialog ref="chooser" :aria-labelledby="titleId">
    <h2 :id="titleId">Buat dokumen</h2>
    <NuxtLink class="choice available" to="/rab/baru" @click="chooser?.close()">
      <strong>RAB</strong><span>Rencana Anggaran Biaya</span>
    </NuxtLink>
    <div class="choice unavailable" aria-disabled="true">
      <strong>Job Order</strong><span>Belum tersedia</span>
    </div>
    <form method="dialog" class="dialog-actions"><button class="button subtle">Batal</button></form>
  </dialog>
</template>
