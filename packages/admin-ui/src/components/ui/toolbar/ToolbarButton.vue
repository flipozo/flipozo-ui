<script setup lang="ts">
import { ToolbarButton } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ disabled?: boolean; class?: string }>()
</script>

<template>
  <ToolbarButton
    :disabled="disabled"
    :class="
      cn(
        'inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
        props.class,
      )
    "
  >
    <slot />
  </ToolbarButton>
</template>
