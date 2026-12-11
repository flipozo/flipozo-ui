<script setup lang="ts">
import { ref } from 'vue'
import { GripVertical } from '@lucide/vue'
import { cn } from '@/lib/cn'

export interface SortableItem {
  id: string
  label: string
  description?: string
}

const props = withDefaults(
  defineProps<{
    modelValue: SortableItem[]
    disabled?: boolean
    class?: string
  }>(),
  {
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [items: SortableItem[]]
}>()

const draggingIndex = ref<number | null>(null)
const dragOverIndex = ref<number | null>(null)
const statusText = ref('')

function moveItem(from: number, to: number) {
  if (props.disabled || from === to || to < 0 || to >= props.modelValue.length) return
  const next = [...props.modelValue]
  const [moved] = next.splice(from, 1)
  if (!moved) return
  next.splice(to, 0, moved)

  const apply = () => {
    emit('update:modelValue', next)
  }

  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!prefersReduced && typeof document !== 'undefined' && 'startViewTransition' in document) {
    ;(document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(
      apply,
    )
  } else {
    apply()
  }

  statusText.value = `Moved ${moved.label} to position ${to + 1} of ${next.length}`
}

function onDragStart(index: number, event: DragEvent) {
  if (props.disabled) return
  draggingIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }
}

function onDragOver(index: number, event: DragEvent) {
  if (props.disabled) return
  event.preventDefault()
  dragOverIndex.value = index
}

function onDrop(index: number, event: DragEvent) {
  event.preventDefault()
  const from = draggingIndex.value
  draggingIndex.value = null
  dragOverIndex.value = null
  if (from !== null) {
    moveItem(from, index)
  }
}

function onDragEnd() {
  draggingIndex.value = null
  dragOverIndex.value = null
}
</script>

<template>
  <div :class="cn('w-full', props.class)">
    <p role="status" class="sr-only">{{ statusText }}</p>

    <ul class="space-y-2">
      <li
        v-for="(item, index) in modelValue"
        :key="item.id"
        :draggable="!disabled"
        :tabindex="disabled ? -1 : 0"
        :style="{ viewTransitionName: `sortable-${item.id}` }"
        :class="
          cn(
            'flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            !disabled && 'cursor-grab active:cursor-grabbing hover:bg-muted/40',
            draggingIndex === index && 'opacity-50',
            dragOverIndex === index && draggingIndex !== index && 'border-primary bg-muted/60',
            disabled && 'opacity-60 cursor-not-allowed',
          )
        "
        @dragstart="onDragStart(index, $event)"
        @dragover="onDragOver(index, $event)"
        @drop="onDrop(index, $event)"
        @dragend="onDragEnd"
        @keydown.up.prevent="moveItem(index, index - 1)"
        @keydown.down.prevent="moveItem(index, index + 1)"
      >
        <div class="flex min-w-0 flex-1 items-center gap-2.5">
          <GripVertical class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <slot name="item" :item="item" :index="index">
            <div class="min-w-0">
              <p class="truncate font-medium text-foreground">{{ item.label }}</p>
              <p v-if="item.description" class="truncate text-xs text-muted-foreground">
                {{ item.description }}
              </p>
            </div>
          </slot>
        </div>
      </li>
    </ul>
  </div>
</template>
