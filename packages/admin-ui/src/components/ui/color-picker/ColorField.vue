<script setup lang="ts">
import { ColorFieldInput, ColorFieldRoot, colorToHex, type Color } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    disabled?: boolean
    id?: string
    class?: string
  }>(),
  {
    modelValue: '#253241',
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onUpdate(val: Color | string | null | undefined) {
  if (!val) {
    emit('update:modelValue', '')
    return
  }
  emit('update:modelValue', typeof val === 'string' ? val : colorToHex(val))
}
</script>

<template>
  <ColorFieldRoot
    :model-value="modelValue"
    :disabled="disabled"
    :class="cn('w-full', props.class)"
    @update:model-value="onUpdate"
  >
    <ColorFieldInput
      :id="id"
      class="flex h-9 w-full rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
    />
  </ColorFieldRoot>
</template>
