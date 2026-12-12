<script setup lang="ts">
import { AccordionRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    type?: 'single' | 'multiple'
    collapsible?: boolean
    defaultValue?: string | string[]
    modelValue?: string | string[]
    class?: string
  }>(),
  {
    type: 'single',
    collapsible: true,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string | string[] | undefined]
}>()
</script>

<template>
  <AccordionRoot
    :type="type"
    :collapsible="collapsible"
    :default-value="defaultValue"
    :model-value="modelValue"
    :class="cn('divide-y divide-border rounded-lg border border-border bg-card', props.class)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <slot />
  </AccordionRoot>
</template>
