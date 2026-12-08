<script setup lang="ts">
import { CollapsibleContent } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <CollapsibleContent :class="cn('overflow-hidden', props.class)">
    <slot />
  </CollapsibleContent>
</template>
