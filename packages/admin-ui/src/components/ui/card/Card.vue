<script setup lang="ts">
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <div
    :class="
      cn(
        'min-w-0 rounded-lg border border-border bg-card text-card-foreground shadow-2xs',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>
