<script setup lang="ts">
import { SplitterResizeHandle as RekaSplitterResizeHandle } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <RekaSplitterResizeHandle
    :class="
      cn(
        'w-1.5 shrink-0 bg-border transition-colors hover:bg-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[orientation=vertical]:h-1.5 data-[orientation=vertical]:w-full',
        props.class,
      )
    "
  />
</template>
