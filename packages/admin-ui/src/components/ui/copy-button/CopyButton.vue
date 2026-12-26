<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { Check, Copy } from '@lucide/vue'
import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface CopyButtonProps {
  value: string
  label?: string
  copiedLabel?: string
  timeout?: number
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
let timer: ReturnType<typeof setTimeout> | undefined

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})

async function handleCopy() {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.value)
    }
    copied.value = true
    emit('copy', props.value)
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, props.timeout)
  } catch (err) {
    emit('error', err)
  }
}
</script>

<template>
  <Button
    :variant="variant"
    :size="size"
    :aria-label="label ? undefined : copied ? copiedLabel : 'Copy to clipboard'"
    :class="cn(!label && !copied && 'min-h-0 p-1', props.class)"
    @click="handleCopy"
  >
    <Check v-if="copied" class="size-3.5 text-success" aria-hidden="true" />
    <Copy v-else class="size-3.5" aria-hidden="true" />
    <span v-if="label || copied">{{ copied ? copiedLabel : label }}</span>
  </Button>
</template>
