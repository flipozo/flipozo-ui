<script setup lang="ts">
import { SplitterPanel as RekaSplitterPanel } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ defaultSize?: number; minSize?: number; class?: string }>()
</script>

<template>
  <RekaSplitterPanel
    :default-size="defaultSize"
    :min-size="minSize"
    :class="cn('p-4', props.class)"
  >
    <slot />
  </RekaSplitterPanel>
</template>
