<script setup lang="ts">
import { ColorSwatch as RekaColorSwatch } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{
  color: string
  class?: string
}>()
</script>

<template>
  <RekaColorSwatch
    :color="color"
    :style="{ backgroundColor: color }"
    :class="cn('size-6 rounded-md border border-border', props.class)"
  />
</template>
