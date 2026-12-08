<script setup lang="ts">
import { ToolbarSeparator } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <ToolbarSeparator :class="cn('mx-1 h-5 w-px bg-border', props.class)" />
</template>
