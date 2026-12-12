<script setup lang="ts">
import { ProgressIndicator, ProgressRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: number
    max?: number
    class?: string
  }>(),
  {
    modelValue: 0,
    max: 100,
  },
)
</script>

<template>
  <ProgressRoot
    :model-value="modelValue"
    :max="max"
    :class="cn('relative h-2 w-full overflow-hidden rounded-full bg-secondary', props.class)"
  >
    <ProgressIndicator
      class="h-full w-full flex-1 bg-primary transition-transform duration-200"
      :style="{
        transform: `translateX(-${100 - (max > 0 ? Math.min(100, Math.max(0, (modelValue / max) * 100)) : 0)}%)`,
      }"
    />
  </ProgressRoot>
</template>
