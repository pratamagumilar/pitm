<script setup lang="ts" generic="T extends RabAmounts">
import { rabSubtotal, type RabAmounts } from '#shared/rab'

defineProps<{ label: string, hideUnit?: boolean }>()
const values = defineModel<T>({ required: true })

function updateVolume(event: Event) {
  const input = event.target as HTMLInputElement
  // Allow a trailing decimal separator while typing; the form requires digits after it.
  if (/^(?:[0-9]{1,9}(?:[.,][0-9]{0,3})?)?$/.test(input.value)) {
    values.value.quantity = input.value
  } else {
    input.value = values.value.quantity
  }
}
</script>

<template>
  <fieldset class="rab-cost-row">
    <legend>{{ label }}</legend>
    <slot name="description" />
    <div class="rab-cost-fields" :class="{ 'rab-cost-fields--no-unit': hideUnit }">
      <label v-if="!hideUnit">Kapasitas / Satuan<input v-model="values.unit" maxlength="32"></label>
      <label>Volume<input :value="values.quantity" inputmode="decimal" pattern="[0-9]{1,9}([.,][0-9]{1,3})?" title="Maksimal 9 digit sebelum dan 3 digit sesudah koma" @input="updateVolume"></label>
      <label>Harga satuan<input v-model.trim="values.unitPrice" inputmode="numeric" pattern="[0-9]{1,15}" maxlength="15" title="Angka Rupiah bulat, tanpa pemisah ribuan"></label>
      <div class="rab-line-total"><span>Jumlah</span><output aria-live="off">{{ rabSubtotal([values], '—') }}</output></div>
      <slot name="actions" />
    </div>
    <slot name="remark" />
  </fieldset>
</template>
