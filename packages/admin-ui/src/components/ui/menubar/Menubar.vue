<script setup lang="ts">
import { MenubarRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <MenubarRoot
    :class="
      cn('flex h-9 items-center gap-1 rounded-lg border border-border bg-card p-1', props.class)
    "
  >
    <slot />
  </MenubarRoot>
</template>
