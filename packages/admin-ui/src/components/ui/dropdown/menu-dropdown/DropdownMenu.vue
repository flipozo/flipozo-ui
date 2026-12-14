<script setup lang="ts">
import { DropdownMenuRoot } from 'reka-ui'

const open = defineModel<boolean>('open')
withDefaults(defineProps<{ modal?: boolean }>(), { modal: true })
</script>

<template>
  <DropdownMenuRoot v-model:open="open" :modal="modal">
    <slot />
  </DropdownMenuRoot>
</template>
