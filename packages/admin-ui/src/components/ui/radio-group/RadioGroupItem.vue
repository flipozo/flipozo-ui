<script setup lang="ts">
import { RadioGroupIndicator, RadioGroupItem } from 'reka-ui'
import { cn } from '@/lib/cn'

export interface RadioGroupItemProps {
  value: string
  id?: string
  disabled?: boolean
  class?: string
}

const props = withDefaults(defineProps<RadioGroupItemProps>(), {
  disabled: false,
})
</script>

<template>
  <RadioGroupItem
    :id="id"
    :value="value"
    :disabled="disabled"
    :class="
      cn(
        'inline-flex aspect-square h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border bg-card p-0 text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary cursor-pointer',
        props.class,
      )
    "
  >
    <RadioGroupIndicator class="flex items-center justify-center">
      <span class="h-2 w-2 rounded-full bg-primary" />
    </RadioGroupIndicator>
  </RadioGroupItem>
</template>
