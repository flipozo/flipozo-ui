<script setup lang="ts">
import { computed, ref } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from '@lucide/vue'
import { cn } from '@/lib/cn'

const alertVariants = cva(
  'relative flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
  {
    variants: {
      variant: {
        info: 'border-border bg-info-subtle text-info',
        success: 'border-success/25 bg-success-subtle text-success',
        warning: 'border-warning/25 bg-warning-subtle text-warning',
        destructive: 'border-destructive/25 bg-destructive-subtle text-destructive',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  },
)

type AlertVariants = VariantProps<typeof alertVariants>

export interface AlertProps {
  variant?: AlertVariants['variant']
  title?: string
  description?: string
  dismissible?: boolean
  class?: string
}

const props = withDefaults(defineProps<AlertProps>(), {
  variant: 'info',
  dismissible: false,
})

const emit = defineEmits<{
  dismiss: []
}>()

const dismissed = ref(false)

const role = computed(() => (props.variant === 'destructive' ? 'alert' : 'status'))

const iconComponent = computed(() => {
  if (props.variant === 'success') return CheckCircle2
  if (props.variant === 'warning') return AlertTriangle
  if (props.variant === 'destructive') return AlertCircle
  return Info
})

function handleDismiss() {
  dismissed.value = true
  emit('dismiss')
}
</script>

<template>
  <div v-if="!dismissed" :role="role" :class="cn(alertVariants({ variant }), props.class)">
    <slot name="icon">
      <component :is="iconComponent" class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
    </slot>

    <div class="min-w-0 flex-1 space-y-1">
      <p v-if="title" class="font-semibold leading-snug">{{ title }}</p>
      <p v-if="description" class="text-sm opacity-90">{{ description }}</p>
      <slot />
      <div v-if="$slots.actions" class="pt-1.5 flex flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </div>

    <button
      v-if="dismissible"
      type="button"
      aria-label="Dismiss"
      class="ml-auto inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      @click="handleDismiss"
    >
      <X class="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
</template>
