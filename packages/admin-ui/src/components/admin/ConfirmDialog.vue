<script setup lang="ts">
import { nextTick } from 'vue'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'default' | 'destructive'
  loading?: boolean
}

const props = withDefaults(defineProps<ConfirmDialogProps>(), {
  confirmLabel: 'Confirm',
  cancelLabel: 'Cancel',
  variant: 'destructive',
  loading: false,
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  confirm: []
  cancel: []
}>()
async function confirm() {
  if (props.loading) return
  emit('confirm')
  // Let the parent enter its pending state before auto-closing synchronous actions.
  await nextTick()
  if (props.open && !props.loading) emit('update:open', false)
}
</script>

<template>
  <AlertDialog :open="open" @update:open="!loading && emit('update:open', $event)">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ title }}</AlertDialogTitle>
        <AlertDialogDescription v-if="description">
          {{ description }}
        </AlertDialogDescription>
      </AlertDialogHeader>

      <slot />

      <AlertDialogFooter>
        <AlertDialogCancel>
          <Button variant="outline" :disabled="loading" @click="emit('cancel')">
            {{ cancelLabel }}
          </Button>
        </AlertDialogCancel>
        <Button
          :variant="variant === 'destructive' ? 'destructive' : 'primary'"
          :loading="loading"
          @click="confirm"
        >
          {{ confirmLabel }}
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
