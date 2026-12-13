<script setup lang="ts">
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui'
import { cn } from '@/lib/cn'

export interface SliderProps {
  modelValue?: number[]
  ariaLabel?: string
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  class?: string
}

const props = withDefaults(defineProps<SliderProps>(), {
  modelValue: () => [50],
  ariaLabel: 'Value',
  min: 0,
  max: 100,
  step: 1,
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: number[]]
}>()
</script>

<template>
  <SliderRoot
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :class="
      cn(
        'relative flex w-full touch-none select-none items-center',
        disabled && 'opacity-50',
        props.class,
      )
    "
    @update:model-value="emit('update:modelValue', $event ?? [])"
  >
    <SliderTrack class="relative h-1.5 w-full grow overflow-hidden rounded-full bg-secondary">
      <SliderRange class="absolute h-full bg-primary" />
    </SliderTrack>
    <SliderThumb
      v-for="(_, index) in modelValue"
      :key="index"
      :aria-label="modelValue.length === 1 ? ariaLabel : `${ariaLabel} ${index + 1}`"
      class="block h-4 w-4 rounded-full border-2 border-primary bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[disabled]:pointer-events-none"
    />
  </SliderRoot>
</template>
