<script setup lang="ts">
defineProps<{ title: string, description: string, confirmLabel: string, cancelLabel?: string, danger?: boolean, busy?: boolean, error?: string }>()
const emit = defineEmits<{ confirm: [], cancel: [], dismiss: [] }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const titleId = useId()
const descriptionId = useId()

function showModal() {
  if (dialog.value && !dialog.value.open) dialog.value.showModal()
}

function close() {
  dialog.value?.close()
}

function cancel() {
  emit('cancel')
}

defineExpose({ showModal, close })
</script>

<template>
  <dialog ref="dialog" class="confirm-dialog" :aria-labelledby="titleId" :aria-describedby="descriptionId" @cancel.prevent="!busy && emit('dismiss')">
    <div class="confirm-mark" :class="{ 'confirm-mark-danger': danger }" aria-hidden="true">!</div>
    <h2 :id="titleId">{{ title }}</h2>
    <p :id="descriptionId" class="muted">{{ description }}</p>
    <slot />
    <p v-if="error" class="error confirm-error" role="alert">{{ error }}</p>
    <div class="confirm-actions">
      <button class="button subtle" type="button" :disabled="busy" autofocus @click="cancel">{{ cancelLabel || 'Batal' }}</button>
      <button class="button" :class="danger ? 'danger' : 'primary'" type="button" :disabled="busy" @click="emit('confirm')">{{ busy ? 'Memproses…' : confirmLabel }}</button>
    </div>
  </dialog>
</template>
