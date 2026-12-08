<script setup lang="ts">
import { AccordionContent } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <AccordionContent :class="cn('overflow-hidden pb-3 text-sm text-muted-foreground', props.class)">
    <slot />
  </AccordionContent>
</template>
