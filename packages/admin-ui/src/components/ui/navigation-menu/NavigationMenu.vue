<script setup lang="ts">
import { NavigationMenuRoot, NavigationMenuViewport } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <NavigationMenuRoot
    :class="cn('relative z-10 flex max-w-max items-center justify-center', props.class)"
  >
    <slot />
    <div class="absolute left-0 top-full flex justify-center">
      <NavigationMenuViewport
        class="mt-1.5 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground"
      />
    </div>
  </NavigationMenuRoot>
</template>
