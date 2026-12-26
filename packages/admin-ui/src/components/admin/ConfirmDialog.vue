<script setup lang="ts">
import { nextTick } from 'vue'
import { AlertCircle } from '@lucide/vue'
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
  closeOnConfirm?: boolean
}

const props = withDefaults(defineProps<ConfirmDialogProps>(), {
  confirmLabel: 'Confirm',
  cancelLabel: 'Cancel',
  variant: 'destructive',
  loading: false,
  closeOnConfirm: true,
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  confirm: []
  cancel: []
}>()
async function confirm() {
  if (props.loading) return
  emit('confirm')
  if (!props.closeOnConfirm) return
  // Let the parent enter its pending state before auto-closing synchronous actions.
  await nextTick()
  if (props.open && !props.loading) emit('update:open', false)
}
</script>

<template>
  <AlertDialog :open="open" @update:open="!loading && emit('update:open', $event)">
    <AlertDialogContent class="gap-0 p-0">
      <AlertDialogHeader class="px-6 pt-5 pb-0">
        <AlertDialogTitle>{{ title }}</AlertDialogTitle>
      </AlertDialogHeader>

      <div class="flex items-center gap-3.5 px-6 py-5">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-lg"
          :class="
            variant === 'destructive'
              ? 'bg-destructive-subtle text-destructive'
              : 'bg-warning/15 text-warning'
          "
          aria-hidden="true"
        >
          <AlertCircle class="size-5" />
        </span>
        <div class="min-w-0 flex-1 space-y-2">
          <AlertDialogDescription v-if="description">
            {{ description }}
          </AlertDialogDescription>
          <slot />
        </div>
      </div>

      <AlertDialogFooter class="border-t border-border px-6 py-4">
        <AlertDialogCancel>
          <Button variant="outline" :disabled="loading" @click="emit('cancel')">
            {{ cancelLabel }}
          </Button>
        </AlertDialogCancel>
        <Button variant="primary" :loading="loading" @click="confirm">
          {{ confirmLabel }}
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
