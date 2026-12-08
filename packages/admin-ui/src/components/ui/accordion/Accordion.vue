<script setup lang="ts">
import { AccordionRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    type?: 'single' | 'multiple'
    collapsible?: boolean
    defaultValue?: string | string[]
    class?: string
  }>(),
  {
    type: 'single',
    collapsible: true,
  },
)
</script>

<template>
  <AccordionRoot
    :type="type"
    :collapsible="collapsible"
    :default-value="defaultValue"
    :class="cn('divide-y divide-border rounded-lg border border-border bg-card', props.class)"
  >
    <slot />
  </AccordionRoot>
</template>
