<script setup lang="ts">
import { DialogTitle } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <DialogTitle :class="cn('text-lg font-semibold leading-none text-title', props.class)">
    <slot />
  </DialogTitle>
</template>
