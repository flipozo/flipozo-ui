import { inject, ref } from 'vue'
import {
  ADMIN_UI_CONTEXT_KEY,
  type ToastMessage,
  type ToastOptions,
  type ToastVariant,
} from '@/types/config'

const defaultDescriptions: Record<ToastVariant, string> = {
  default: 'Notification update.',
  success: 'The action completed successfully.',
  error: 'Something went wrong. Please try again.',
  warning: 'Please review before continuing.',
  info: 'Here is an update for your workspace.',
}

export function createToastState() {
  const toasts = ref<ToastMessage[]>([])
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  let counter = 0

  function dismiss(id: string) {
    const timer = timers.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.delete(id)
    }
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function push(options: ToastOptions): string {
    const id = `toast-${++counter}-${Date.now()}`
    const duration = options.duration ?? 5000
    const variant = options.variant ?? 'default'
    const message: ToastMessage = {
      id,
      title: options.title,
      description: options.description?.trim() || defaultDescriptions[variant],
      variant,
      duration,
    }
    toasts.value = [...toasts.value, message]

    if (duration > 0 && typeof window !== 'undefined') {
      const timer = setTimeout(() => {
        dismiss(id)
      }, duration)
      timers.set(id, timer)
    }
    return id
  }

  function clear() {
    for (const timer of timers.values()) {
      clearTimeout(timer)
    }
    timers.clear()
    toasts.value = []
  }

  return {
    toasts,
    push,
    success: (title: string, description?: string) =>
      push({ title, description, variant: 'success' }),
    error: (title: string, description?: string) => push({ title, description, variant: 'error' }),
    warning: (title: string, description?: string) =>
      push({ title, description, variant: 'warning' }),
    info: (title: string, description?: string) => push({ title, description, variant: 'info' }),
    dismiss,
    clear,
  }
}

export function useToast() {
  const ctx = inject(ADMIN_UI_CONTEXT_KEY, null)
  if (!ctx) {
    throw new Error('useToast() must be used within <AdminUiProvider>.')
  }
  return ctx.toast
}
