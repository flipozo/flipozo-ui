<script setup lang="ts">
import { HoverCardContent, HoverCardPortal } from 'reka-ui'
import { cn } from '@/lib/cn'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    align?: 'start' | 'center' | 'end'
    sideOffset?: number
    class?: string
  }>(),
  {
    align: 'center',
    sideOffset: 6,
  },
)
</script>

<template>
  <HoverCardPortal>
    <HoverCardContent
      v-bind="$attrs"
      :align="align"
      :side-offset="sideOffset"
      :class="
        cn(
          'z-50 w-64 rounded-lg border border-border bg-popover p-4 text-popover-foreground outline-none',
          props.class,
        )
      "
    >
      <slot />
    </HoverCardContent>
  </HoverCardPortal>
</template>
