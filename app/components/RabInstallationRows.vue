<script setup lang="ts">
import { installations, type RabDraftInput } from '#shared/rab'

const props = defineProps<{ context: string }>()
const items = defineModel<(RabDraftInput['nidi'][number] & { key: number })[]>({ required: true })
const group = useTemplateRef<HTMLElement>('group')

function remove(index: number) {
  if (!window.confirm(`Hapus rincian ${index + 1} ${props.context}?`)) return
  const next = items.value[index + 1]?.key ?? items.value[index - 1]?.key
  items.value.splice(index, 1)
  nextTick(() => group.value?.querySelector<HTMLElement>(`[data-row="${next}"] input`)?.focus())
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
  </div>
</template>
