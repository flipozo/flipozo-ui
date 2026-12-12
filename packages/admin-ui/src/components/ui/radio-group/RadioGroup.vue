<script setup lang="ts">
import { RadioGroupRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

export interface RadioGroupProps {
  modelValue?: string
  disabled?: boolean
  orientation?: 'horizontal' | 'vertical'
  class?: string
}

const props = withDefaults(defineProps<RadioGroupProps>(), {
  disabled: false,
  orientation: 'vertical',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <RadioGroupRoot
    :model-value="modelValue"
    :disabled="disabled"
    :orientation="orientation"
    :class="
      cn(
        'grid gap-2',
        orientation === 'horizontal' && 'grid-flow-col auto-cols-max gap-4',
        props.class,
      )
    "
    @update:model-value="emit('update:modelValue', $event != null ? String($event) : '')"
  >
    <slot />
  </RadioGroupRoot>
</template>
