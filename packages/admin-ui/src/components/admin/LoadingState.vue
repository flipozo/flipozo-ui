<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    rows?: number
    label?: string
    class?: string
  }>(),
  {
    rows: 4,
    label: 'Loading content...',
  },
)
</script>

<template>
  <div role="status" :aria-label="label" :class="cn('space-y-3', props.class)">
    <Skeleton v-for="i in rows" :key="i" class="h-10 w-full" />
    <span class="sr-only">{{ label }}</span>
  </div>
</template>
