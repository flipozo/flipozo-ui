<script setup lang="ts">
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui'
import { Check, Minus } from 'lucide-vue-next'
import { cn } from '@/lib/cn'

export interface CheckboxProps {
  modelValue?: boolean | 'indeterminate'
  disabled?: boolean
  id?: string
  name?: string
  ariaLabel?: string
  class?: string
}

const props = withDefaults(defineProps<CheckboxProps>(), {
  modelValue: false,
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean | 'indeterminate']
}>()
</script>

<template>
  <CheckboxRoot
    :id="id"
    :name="name"
    :model-value="modelValue"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :class="
      cn(
        'peer inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-input bg-card text-primary-foreground shadow-2xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary cursor-pointer',
        props.class,
      )
    "
    @update:model-value="emit('update:modelValue', $event)"
  >
    <CheckboxIndicator class="flex items-center justify-center text-current">
      <Minus v-if="modelValue === 'indeterminate'" class="h-3 w-3" aria-hidden="true" />
      <Check v-else class="h-3 w-3" aria-hidden="true" />
    </CheckboxIndicator>
  </CheckboxRoot>
</template>
