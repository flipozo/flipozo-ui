<script setup lang="ts">
import { ContextMenuRoot } from 'reka-ui'

const open = defineModel<boolean>('open')
defineProps<{ modal?: boolean }>()
</script>

<template>
  <ContextMenuRoot v-model:open="open" :modal="modal">
    <slot />
  </ContextMenuRoot>
</template>
