<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { Check, Copy } from '@lucide/vue'
import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/cn'

defineOptions({ inheritAttrs: false })

export interface CopyButtonProps {
  value: string
  label?: string
  copiedLabel?: string
  timeout?: number
  manualFallback?: boolean
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  class?: string
}

const props = withDefaults(defineProps<CopyButtonProps>(), {
  copiedLabel: 'Copied',
  timeout: 1800,
  variant: 'outline',
  size: 'sm',
})

const emit = defineEmits<{
  copy: [value: string]
  error: [error: unknown]
}>()

const copied = ref(false)
const failed = ref(false)
const copying = ref(false)
let attempt = 0
let timer: ReturnType<typeof setTimeout> | undefined

function reset() {
  attempt++
  if (timer) clearTimeout(timer)
  copied.value = failed.value = copying.value = false
}
watch(() => props.value, reset)
onBeforeUnmount(reset)

async function handleCopy() {
  if (copying.value) return
  reset()
  const current = attempt
  const value = props.value
  copying.value = true
  try {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      throw new Error('Clipboard is unavailable.')
    }
    await navigator.clipboard.writeText(value)
    if (current !== attempt) return
    copied.value = true
    timer = setTimeout(() => {
      copied.value = false
    }, props.timeout)
    emit('copy', value)
  } catch (error) {
    if (current !== attempt) return
    failed.value = true
    emit('error', error)
  } finally {
    if (current === attempt) copying.value = false
  }
}
</script>

<template>
  <Button
    :variant="variant"
    :size="size"
    :disabled="copying"
    :aria-label="label ? undefined : copied ? copiedLabel : 'Copy to clipboard'"
    :class="cn(!label && !copied && 'min-h-0 p-1', props.class)"
    v-bind="$attrs"
    @click="handleCopy"
  >
    <Check v-if="copied" class="size-3.5 text-success" aria-hidden="true" />
    <Copy v-else class="size-3.5" aria-hidden="true" />
    <span v-if="label || copied">{{ copied ? copiedLabel : label }}</span>
    <span v-if="failed" role="status" class="text-xs">Copy failed</span>
  </Button>
  <input
    v-if="failed && manualFallback"
    type="text"
    readonly
    :value="value"
    aria-label="Select and copy manually"
    class="min-w-0 flex-1 select-all text-xs"
    @focus="($event.target as HTMLInputElement).select()"
  />
</template>
