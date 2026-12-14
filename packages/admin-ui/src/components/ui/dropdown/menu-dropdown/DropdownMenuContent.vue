<script setup lang="ts">
import { DropdownMenuContent, DropdownMenuPortal } from 'reka-ui'
import { cn } from '@/lib/cn'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    align?: 'start' | 'center' | 'end'
    sideOffset?: number
    class?: string
  }>(),
  {
    align: 'end',
    sideOffset: 8,
  },
)
</script>

<template>
  <DropdownMenuPortal>
    <DropdownMenuContent
      v-bind="$attrs"
      :align="align"
      :side-offset="sideOffset"
      :class="
        cn(
          'z-50 flex min-w-[150px] flex-col gap-0.5 overflow-hidden rounded-lg border border-white bg-popover p-2 text-popover-foreground shadow-[0_0_20px_#1c273214]',
          props.class,
        )
      "
    >
      <slot />
    </DropdownMenuContent>
  </DropdownMenuPortal>
</template>
