<script setup lang="ts">
import { SplitterGroup as RekaSplitterGroup } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    direction?: 'horizontal' | 'vertical'
    class?: string
  }>(),
  { direction: 'horizontal' },
)
</script>

<template>
  <RekaSplitterGroup
    :direction="direction"
    :class="cn('flex h-full w-full overflow-hidden rounded-lg border border-border', props.class)"
  >
    <slot />
  </RekaSplitterGroup>
</template>
