<script setup lang="ts">
import { DialogRoot } from 'reka-ui'

export interface SheetProps {
  open?: boolean
  defaultOpen?: boolean
}

defineProps<SheetProps>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()
</script>

<template>
  <DialogRoot
    :open="open"
    :default-open="defaultOpen"
    @update:open="emit('update:open', $event)"
  >
    <slot />
  </DialogRoot>
</template>
