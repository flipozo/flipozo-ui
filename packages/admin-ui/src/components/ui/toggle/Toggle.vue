<script setup lang="ts">
import { Toggle as RekaToggle } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    disabled?: boolean
    class?: string
  }>(),
  {
    modelValue: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()
</script>

<template>
  <RekaToggle
    :model-value="modelValue"
    :disabled="disabled"
    :class="
      cn(
        'inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground cursor-pointer',
        props.class,
      )
    "
    @update:model-value="emit('update:modelValue', Boolean($event))"
  >
    <slot />
  </RekaToggle>
</template>
