<script setup lang="ts">
import { AccordionItem } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ value: string; disabled?: boolean; class?: string }>()
</script>

<template>
  <AccordionItem :value="value" :disabled="disabled" :class="cn('px-4', props.class)">
    <slot />
  </AccordionItem>
</template>
