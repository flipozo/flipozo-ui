<script setup lang="ts">
import { useSortableItems } from './useSortableItems'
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

const { draggingId, dragOverId, statusText, moveItem, onDragStart, onDragOver, onDrop, onDragEnd } =
  useSortableItems(
    () => props.modelValue,
    (item) => item.label,
    (items) => emit('update:modelValue', items),
    () => props.disabled,
    true,
  )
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
            draggingId === item.id && 'opacity-50',
            dragOverId === item.id && draggingId !== item.id && 'border-primary bg-muted/60',
            disabled && 'opacity-60 cursor-not-allowed',
          )
        "
        @dragstart="onDragStart(item.id, $event)"
        @dragover="onDragOver(item.id, $event)"
        @drop="onDrop(item.id, $event)"
        @dragend="onDragEnd"
        @keydown.up.prevent="moveItem(index, index - 1, $event)"
        @keydown.down.prevent="moveItem(index, index + 1, $event)"
      >
        <div class="flex min-w-0 flex-1 items-center gap-2.5">
          <GripVertical class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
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
