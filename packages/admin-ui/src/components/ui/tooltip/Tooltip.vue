<script setup lang="ts">
import { TooltipRoot } from 'reka-ui'

const open = defineModel<boolean>('open')
defineProps<{
  delayDuration?: number
  disabled?: boolean
}>()
</script>

<template>
  <TooltipRoot v-model:open="open" :delay-duration="delayDuration" :disabled="disabled">
    <slot />
  </TooltipRoot>
</template>
