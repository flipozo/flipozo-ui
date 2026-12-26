<script setup lang="ts">
import { TooltipArrow, TooltipContent, TooltipPortal } from 'reka-ui'
import { cn } from '@/lib/cn'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    side?: 'top' | 'right' | 'bottom' | 'left'
    sideOffset?: number
    arrow?: boolean
    class?: string
  }>(),
  {
    side: 'top',
    sideOffset: 6,
    arrow: true,
  },
)
</script>

<template>
  <TooltipPortal>
    <TooltipContent
      v-bind="$attrs"
      :side="side"
      :side-offset="sideOffset"
      :class="
        cn(
          'z-50 rounded-lg border border-border bg-[#f8f9fb] px-2.5 py-1 text-xs font-medium text-popover-foreground',
          props.class,
        )
      "
    >
      <slot />
      <TooltipArrow v-if="arrow" class="fill-[#f8f9fb] stroke-border -translate-y-[1px]" />
    </TooltipContent>
  </TooltipPortal>
</template>
