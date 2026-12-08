<script setup lang="ts">
import { HoverCardRoot } from 'reka-ui'

const open = defineModel<boolean>('open')
</script>

<template>
  <HoverCardRoot v-model:open="open">
    <slot />
  </HoverCardRoot>
</template>
