<script setup lang="ts">
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <h2 :class="cn('text-base font-semibold leading-tight', props.class)">
    <slot />
  </h2>
</template>
