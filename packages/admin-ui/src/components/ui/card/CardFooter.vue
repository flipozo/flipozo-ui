<script setup lang="ts">
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <div :class="cn('flex items-center gap-2 border-t border-border p-5 pt-4', props.class)">
    <slot />
  </div>
</template>
