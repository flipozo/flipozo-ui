<script setup lang="ts">
import { computed } from 'vue'
import { AlertTriangle, Check, Info, X } from '@lucide/vue'
import type { ToastMessage } from '@/types/config'
import { cn } from '@/lib/cn'

const props = defineProps<{
  toast: ToastMessage
}>()

const emit = defineEmits<{
  dismiss: [id: string]
}>()

const isError = computed(() => props.toast.variant === 'error')

const iconBgClasses: Record<ToastMessage['variant'], string> = {
  default: 'bg-primary text-primary-foreground',
  success: 'bg-success text-white',
  error: 'bg-destructive text-white',
  warning: 'bg-warning text-white',
  info: 'bg-info text-white',
}
</script>

<template>
  <div
    :role="isError ? 'alert' : 'status'"
    :aria-live="isError ? 'assertive' : 'polite'"
    :class="
      cn(
        'pointer-events-auto relative flex w-full items-start gap-3 rounded-lg bg-card px-4 py-3.5 shadow-[0_0_20px_#1c273214]',
      )
    "
  >
    <span
      :class="
        cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
          iconBgClasses[toast.variant],
        )
      "
      aria-hidden="true"
    >
      <Check v-if="toast.variant === 'success'" class="h-3.5 w-3.5 stroke-[2.75]" />
      <X v-else-if="toast.variant === 'error'" class="h-3.5 w-3.5 stroke-[2.75]" />
      <AlertTriangle v-else-if="toast.variant === 'warning'" class="h-3.5 w-3.5" />
      <Info v-else class="h-3.5 w-3.5" />
    </span>

    <div class="min-w-0 flex-1">
      <p class="text-sm font-semibold leading-snug text-title">{{ toast.title }}</p>
      <p v-if="toast.description" class="mt-0.5 text-sm leading-snug text-muted-foreground">
        {{ toast.description }}
      </p>
    </div>

    <button
      type="button"
      aria-label="Dismiss notification"
      class="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      @click="emit('dismiss', toast.id)"
    >
      <X class="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
</template>
