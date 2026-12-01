<script setup lang="ts">
const props = defineProps<{ label: string, options: Readonly<Record<string, string>>, disabled?: boolean }>()
const emit = defineEmits<{ choose: [code: string] }>()

const id = useId()
const input = useTemplateRef<HTMLInputElement>('input')
const open = ref(false)
const query = ref('')
const active = ref(-1)
const options = computed(() => {
  const term = query.value.trim().toLocaleLowerCase('id')
  return Object.entries(props.options).filter(([code, label]) =>
    `${label} ${code.replaceAll('_', ' ')}`.toLocaleLowerCase('id').includes(term),
  )
})

function close() {
  open.value = false
  query.value = ''
  active.value = -1
}

function choose(index: number) {
  const option = options.value[index]
  if (props.disabled || input.value?.matches(':disabled') || !option) return
  close()
  emit('choose', option[0])
}

function move(direction: number) {
  open.value = true
  if (!options.value.length) return
  active.value = active.value < 0
    ? (direction > 0 ? 0 : options.value.length - 1)
    : (active.value + direction + options.value.length) % options.value.length
  nextTick(() => document.getElementById(`${id}-${active.value}`)?.scrollIntoView({ block: 'nearest' }))
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    move(event.key === 'ArrowDown' ? 1 : -1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    if (open.value) choose(active.value)
  } else if (event.key === 'Escape' && open.value) {
    event.stopPropagation()
    close()
  }
}

function search(event: Event) {
  query.value = (event.target as HTMLInputElement).value
  open.value = true
  active.value = options.value.length ? 0 : -1
}
</script>

<template>
  <div class="rab-picker">
    <label :for="id">{{ label }}</label>
    <input
      :id="id" ref="input" :value="query" type="text" role="combobox"
      autocomplete="off" aria-autocomplete="list" :aria-expanded="open"
      :aria-controls="`${id}-options`" :aria-activedescendant="open && active >= 0 ? `${id}-${active}` : undefined"
      :disabled="disabled" placeholder="Ketik untuk mencari…"
      @focus="open = true" @click="open = true" @blur="close"
      @input="search" @keydown="onKeydown"
    >
    <div v-show="open" class="rab-picker-popup">
      <ul :id="`${id}-options`" role="listbox" :aria-label="label">
        <li v-for="([code, name], index) in options" :id="`${id}-${index}`" :key="code"
          role="option" :aria-selected="active === index" @mousedown.prevent @click="choose(index)">
          {{ name }}
        </li>
      </ul>
      <p v-if="!options.length" class="muted" role="status">Tidak ada hasil.</p>
    </div>
  </div>
</template>
