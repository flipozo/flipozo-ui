<script setup lang="ts">
import { ColorFieldInput, ColorFieldRoot } from 'reka-ui'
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
</script>

<template>
  <ColorFieldRoot
    :id="id"
    :model-value="modelValue"
    :disabled="disabled"
    :class="cn('w-full', props.class)"
    @update:model-value="emit('update:modelValue', $event ? String($event) : '')"
  >
    <ColorFieldInput
      class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1.5 font-mono text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
    />
  </ColorFieldRoot>
</template>
