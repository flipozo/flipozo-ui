<script setup lang="ts">
import { MenubarTrigger } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <MenubarTrigger
    :class="
      cn(
        'flex cursor-pointer select-none items-center rounded-md px-3 py-1 text-sm font-medium text-foreground outline-none hover:bg-muted data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
        props.class,
      )
    "
  >
    <slot />
  </MenubarTrigger>
</template>
