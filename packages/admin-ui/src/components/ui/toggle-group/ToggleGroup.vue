<script setup lang="ts">
import { ToggleGroupRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: string | string[]
    type?: 'single' | 'multiple'
    disabled?: boolean
    class?: string
  }>(),
  {
    type: 'single',
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string | string[] | undefined]
}>()
</script>

<template>
  <ToggleGroupRoot
    :model-value="modelValue"
    :type="type"
    :disabled="disabled"
    :class="
      cn('inline-flex items-center gap-1 rounded-lg border border-border bg-muted p-1', props.class)
    "
    @update:model-value="emit('update:modelValue', $event as string | string[] | undefined)"
  >
    <slot />
  </ToggleGroupRoot>
</template>
