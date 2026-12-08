<script setup lang="ts">
import { SelectIcon, SelectTrigger } from 'reka-ui'
import { ChevronDown } from 'lucide-vue-next'
import { cn } from '@/lib/cn'

export interface SelectTriggerProps {
  id?: string
  disabled?: boolean
  invalid?: boolean
  class?: string
}

const props = withDefaults(defineProps<SelectTriggerProps>(), {
  disabled: false,
  invalid: false,
})
</script>

<template>
  <SelectTrigger
    :id="id"
    :disabled="disabled"
    :aria-invalid="invalid ? 'true' : undefined"
    :class="
      cn(
        'flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-card px-3 py-1.5 text-sm text-foreground shadow-2xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted-foreground cursor-pointer',
        invalid && 'border-destructive focus-visible:ring-destructive',
        props.class,
      )
    "
  >
    <slot />
    <SelectIcon as-child>
      <ChevronDown class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </SelectIcon>
  </SelectTrigger>
</template>
