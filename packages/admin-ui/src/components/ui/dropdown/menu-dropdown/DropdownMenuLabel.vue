<script setup lang="ts">
import { DropdownMenuLabel } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <DropdownMenuLabel
    :class="cn('px-2 py-1.5 text-xs font-semibold text-muted-foreground', props.class)"
  >
    <slot />
  </DropdownMenuLabel>
</template>
