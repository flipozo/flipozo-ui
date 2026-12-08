<script setup lang="ts">
import { TabsContent } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ value: string; class?: string }>()
</script>

<template>
  <TabsContent :value="value" :class="cn('mt-3 focus-visible:outline-none', props.class)">
    <slot />
  </TabsContent>
</template>
