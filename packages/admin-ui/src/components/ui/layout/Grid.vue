<script setup lang="ts">
import { cva, type VariantProps } from 'class-variance-authority'
import { Primitive, type PrimitiveProps } from 'reka-ui'
import { cn } from '@/lib/cn'

const gridVariants = cva('grid', {
  variants: {
    cols: {
      1: 'grid-cols-1',
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
      5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5',
      6: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
    },
    gap: {
      none: 'gap-0',
      xs: 'gap-2',
      sm: 'gap-3',
      md: 'gap-4',
      lg: 'gap-6',
    },
  },
  defaultVariants: {
    cols: 3,
    gap: 'md',
  },
})

type GridVariants = VariantProps<typeof gridVariants>

export interface GridProps extends PrimitiveProps {
  cols?: GridVariants['cols']
  gap?: GridVariants['gap']
  class?: string
}

const props = withDefaults(defineProps<GridProps>(), {
  as: 'div',
  cols: 3,
  gap: 'md',
})
</script>

<template>
  <Primitive :as="as" :as-child="asChild" :class="cn(gridVariants({ cols, gap }), props.class)">
    <slot />
  </Primitive>
</template>
