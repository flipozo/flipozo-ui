<script setup lang="ts">
import { tv, type VariantProps } from 'tailwind-variants'
import { Primitive, type PrimitiveProps } from 'reka-ui'

const containerVariants = tv({
  base: 'mx-auto w-full px-4 sm:px-6',
  variants: {
    size: {
      sm: 'max-w-2xl',
      md: 'max-w-4xl',
      lg: 'max-w-6xl',
      xl: 'max-w-7xl',
      full: 'max-w-full',
    },
  },
  defaultVariants: {
    size: 'xl',
  },
})

type ContainerVariants = VariantProps<typeof containerVariants>

export interface ContainerProps extends PrimitiveProps {
  size?: ContainerVariants['size']
  class?: string
}

const props = withDefaults(defineProps<ContainerProps>(), {
  as: 'div',
  size: 'xl',
})
</script>

<template>
  <Primitive :as="as" :as-child="asChild" :class="containerVariants({ size, class: props.class })">
    <slot />
  </Primitive>
</template>
