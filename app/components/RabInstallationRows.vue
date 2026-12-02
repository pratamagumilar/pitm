<script setup lang="ts">
import { installations, type RabDraftInput } from '#shared/rab'

const props = defineProps<{ context: string }>()
const items = defineModel<(RabDraftInput['nidi'][number] & { key: number })[]>({ required: true })
const group = useTemplateRef<HTMLElement>('group')
const confirmDialog = useTemplateRef('confirmDialog')
const selectedKey = ref<number>()

function remove(index: number) {
  selectedKey.value = items.value[index]?.key
  confirmDialog.value?.showModal()
}

function confirmRemove() {
  const index = items.value.findIndex(item => item.key === selectedKey.value)
  if (index < 0) return
  const next = items.value[index + 1]?.key ?? items.value[index - 1]?.key
  confirmDialog.value?.close()
  items.value.splice(index, 1)
  nextTick(() => group.value?.querySelector<HTMLElement>(`[data-row="${next}"] input`)?.focus())
}

function cancelRemove() {
  confirmDialog.value?.close()
  nextTick(() => group.value?.querySelector<HTMLElement>(`[data-row="${selectedKey.value}"] button`)?.focus())
}
</script>

<template>
  <div ref="group">
    <RabCostRow v-for="(item, index) in items" :key="item.key" v-model="items[index]!"
      :data-row="item.key" :label="`${index + 1}. ${item.name && item.code !== 'LAINNYA' ? item.name : installations[item.code]}`">
      <template v-if="item.code === 'LAINNYA'" #description>
        <label class="rab-item-description">Uraian lainnya<input v-model="item.name" maxlength="200"></label>
      </template>
      <template #actions>
        <button class="button remove" type="button" :aria-label="`Hapus rincian ${index + 1} ${context}`" @click="remove(index)">Hapus</button>
      </template>
    </RabCostRow>
    <ConfirmDialog ref="confirmDialog" title="Hapus rincian?" :description="`Rincian ${props.context} akan dihapus dari draf ini.`"
      confirm-label="Hapus" danger @cancel="cancelRemove" @dismiss="cancelRemove" @confirm="confirmRemove" />
  </div>
</template>
