<script setup lang="ts">
import { NavigationMenuTrigger } from 'reka-ui'
import { ChevronDown } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <NavigationMenuTrigger
    :class="
      cn(
        'group inline-flex h-9 items-center justify-center gap-1 rounded-md bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
        props.class,
      )
    "
  >
    <slot />
    <ChevronDown
      class="h-3.5 w-3.5 transition-transform group-data-[state=open]:rotate-180"
      aria-hidden="true"
    />
  </NavigationMenuTrigger>
</template>
