<script setup lang="ts">
import { tv, type VariantProps } from 'tailwind-variants'
import { Primitive, type PrimitiveProps } from 'reka-ui'

const stackVariants = tv({
  base: 'flex',
  variants: {
    direction: {
      vertical: 'flex-col',
      horizontal: 'flex-row',
    },
    gap: {
      none: 'gap-0',
      xs: 'gap-1.5',
      sm: 'gap-2.5',
      md: 'gap-4',
      lg: 'gap-6',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
    },
    justify: {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between',
    },
    wrap: {
      true: 'flex-wrap',
      false: 'flex-nowrap',
    },
  },
  defaultVariants: {
    direction: 'vertical',
    gap: 'md',
    align: 'stretch',
    justify: 'start',
    wrap: false,
  },
})

type StackVariants = VariantProps<typeof stackVariants>

export interface StackProps extends PrimitiveProps {
  direction?: StackVariants['direction']
  gap?: StackVariants['gap']
  align?: StackVariants['align']
  justify?: StackVariants['justify']
  wrap?: boolean
  class?: string
}

const props = withDefaults(defineProps<StackProps>(), {
  as: 'div',
  direction: 'vertical',
  gap: 'md',
  align: 'stretch',
  justify: 'start',
  wrap: false,
})
</script>

<template>
  <Primitive
    :as="as"
    :as-child="asChild"
    :class="stackVariants({ direction, gap, align, justify, wrap, class: props.class })"
  >
    <slot />
  </Primitive>
</template>
