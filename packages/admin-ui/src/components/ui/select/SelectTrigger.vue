<script setup lang="ts">
import { SelectIcon, SelectTrigger } from 'reka-ui'
import { ChevronDown } from '@lucide/vue'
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
        'group flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted-foreground cursor-pointer',
        invalid && 'border-destructive focus-visible:ring-destructive',
        props.class,
      )
    "
  >
    <slot />
    <SelectIcon as-child>
      <ChevronDown
        class="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180 group-aria-expanded:rotate-180"
        aria-hidden="true"
      />
    </SelectIcon>
  </SelectTrigger>
</template>
