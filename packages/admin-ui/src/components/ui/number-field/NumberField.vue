<script setup lang="ts">
import {
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
} from 'reka-ui'
import { Minus, Plus } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: number
    min?: number
    max?: number
    step?: number
    disabled?: boolean
    id?: string
    class?: string
  }>(),
  {
    step: 1,
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number | undefined]
}>()
</script>

<template>
  <NumberFieldRoot
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :class="
      cn(
        'inline-flex h-9 w-36 items-center overflow-hidden rounded-lg border border-border bg-card text-sm text-foreground focus-within:ring-2 focus-within:ring-ring',
        disabled && 'opacity-50',
        props.class,
      )
    "
    @update:model-value="emit('update:modelValue', $event)"
  >
    <NumberFieldDecrement
      aria-label="Decrease value"
      class="flex h-full w-10 shrink-0 items-center justify-center border-r border-border bg-[#f9fafb] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
    >
      <Minus class="h-3.5 w-3.5" aria-hidden="true" />
    </NumberFieldDecrement>
    <NumberFieldInput
      :id="id"
      class="h-full w-full min-w-0 bg-card px-2 text-center text-sm font-medium tabular-nums text-foreground focus:outline-none"
    />
    <NumberFieldIncrement
      aria-label="Increase value"
      class="flex h-full w-10 shrink-0 items-center justify-center border-l border-border bg-[#f9fafb] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
    >
      <Plus class="h-3.5 w-3.5" aria-hidden="true" />
    </NumberFieldIncrement>
  </NumberFieldRoot>
</template>
