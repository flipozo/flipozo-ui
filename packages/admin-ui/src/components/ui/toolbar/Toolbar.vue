<script setup lang="ts">
import { ToolbarRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <ToolbarRoot
    :class="cn('flex items-center gap-1 rounded-lg border border-border bg-card p-1', props.class)"
  >
    <slot />
  </ToolbarRoot>
</template>
