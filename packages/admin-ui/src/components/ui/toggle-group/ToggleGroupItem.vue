<script setup lang="ts">
import { ToggleGroupItem } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    value: string
    disabled?: boolean
    class?: string
  }>(),
  { disabled: false },
)
</script>

<template>
  <ToggleGroupItem
    :value="value"
    :disabled="disabled"
    :class="
      cn(
        'inline-flex h-7 items-center justify-center rounded-md border border-transparent px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=on]:border-border data-[state=on]:bg-card data-[state=on]:text-foreground cursor-pointer',
        props.class,
      )
    "
  >
    <slot />
  </ToggleGroupItem>
</template>
