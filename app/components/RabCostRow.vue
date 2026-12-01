<script setup lang="ts" generic="T extends RabAmounts">
import { rabSubtotal, type RabAmounts } from '#shared/rab'

defineProps<{ label: string }>()
const values = defineModel<T>({ required: true })
</script>

<template>
  <fieldset class="rab-cost-row">
    <legend>{{ label }}</legend>
    <slot name="description" />
    <div class="rab-cost-fields">
      <label>Kapasitas / Satuan<input v-model="values.unit" maxlength="32"></label>
      <label>Volume<input v-model.trim="values.quantity" inputmode="decimal" pattern="[0-9]{1,9}([.,][0-9]{1,3})?" maxlength="13" title="Maksimal 9 digit sebelum dan 3 digit sesudah koma"></label>
      <label>Harga satuan<input v-model.trim="values.unitPrice" inputmode="numeric" pattern="[0-9]{1,15}" maxlength="15" title="Angka Rupiah bulat, tanpa pemisah ribuan"></label>
      <div class="rab-line-total"><span>Jumlah</span><output aria-live="off">{{ rabSubtotal([values], '—') }}</output></div>
      <slot name="actions" />
    </div>
  </fieldset>
</template>
