<script setup lang="ts">
import { computed } from 'vue'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-vue-next'
import type { ToastMessage } from '@/types/config'
import { cn } from '@/lib/cn'

const props = defineProps<{
  toast: ToastMessage
}>()

const emit = defineEmits<{
  dismiss: [id: string]
}>()

const isError = computed(() => props.toast.variant === 'error')

const variantClasses: Record<ToastMessage['variant'], string> = {
  default: 'border-border bg-card text-card-foreground',
  success: 'border-success/30 bg-card text-card-foreground',
  error: 'border-destructive/40 bg-card text-card-foreground',
  warning: 'border-warning/40 bg-card text-card-foreground',
  info: 'border-info/40 bg-card text-card-foreground',
}

const iconColorClasses: Record<ToastMessage['variant'], string> = {
  default: 'text-foreground',
  success: 'text-success',
  error: 'text-destructive',
  warning: 'text-warning',
  info: 'text-info',
}
</script>

<template>
  <div
    :role="isError ? 'alert' : 'status'"
    :aria-live="isError ? 'assertive' : 'polite'"
    :class="
      cn(
        'pointer-events-auto relative flex w-full items-start gap-3 rounded-lg border p-4 shadow-lg',
        variantClasses[toast.variant],
      )
    "
  >
    <CheckCircle2
      v-if="toast.variant === 'success'"
      :class="cn('mt-0.5 h-4 w-4 shrink-0', iconColorClasses[toast.variant])"
      aria-hidden="true"
    />
    <AlertCircle
      v-else-if="toast.variant === 'error'"
      :class="cn('mt-0.5 h-4 w-4 shrink-0', iconColorClasses[toast.variant])"
      aria-hidden="true"
    />
    <AlertTriangle
      v-else-if="toast.variant === 'warning'"
      :class="cn('mt-0.5 h-4 w-4 shrink-0', iconColorClasses[toast.variant])"
      aria-hidden="true"
    />
    <Info
      v-else
      :class="cn('mt-0.5 h-4 w-4 shrink-0', iconColorClasses[toast.variant])"
      aria-hidden="true"
    />

    <div class="min-w-0 flex-1">
      <p class="text-sm font-medium leading-tight">{{ toast.title }}</p>
      <p v-if="toast.description" class="mt-1 text-xs text-muted-foreground">
        {{ toast.description }}
      </p>
    </div>

    <button
      type="button"
      aria-label="Dismiss notification"
      class="rounded-sm p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      @click="emit('dismiss', toast.id)"
    >
      <X class="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  </div>
</template>
