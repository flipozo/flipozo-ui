<script setup lang="ts">
import { AlertDialogRoot } from 'reka-ui'

export interface AlertDialogProps {
  open?: boolean
  defaultOpen?: boolean
}

withDefaults(defineProps<AlertDialogProps>(), { open: undefined })

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()
</script>

<template>
  <AlertDialogRoot
    :open="open"
    :default-open="defaultOpen"
    @update:open="emit('update:open', $event)"
  >
    <slot />
  </AlertDialogRoot>
</template>
