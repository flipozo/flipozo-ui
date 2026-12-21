<script setup lang="ts">
import { tv, type VariantProps } from 'tailwind-variants'

const badgeVariants = tv({
  base: 'inline-flex items-center justify-center gap-1 border px-2 py-1 text-xs/tight font-medium transition-colors',
  variants: {
    variant: {
      default: 'border-transparent bg-primary text-primary-foreground',
      outline: 'border-border bg-transparent text-foreground',
      destructive: 'border-transparent bg-destructive-subtle text-destructive',
      success: 'border-transparent bg-success-subtle text-success',
      warning: 'border-transparent bg-warning-subtle text-warning',
      info: 'border-transparent bg-info-subtle text-info',
    },
    radius: {
      full: 'rounded-full',
      md: 'rounded-md',
    },
  },
  defaultVariants: {
    variant: 'default',
    radius: 'md',
  },
})

type BadgeVariants = VariantProps<typeof badgeVariants>

export interface BadgeProps {
  variant?: BadgeVariants['variant']
  radius?: BadgeVariants['radius']
  class?: string
}

const props = withDefaults(defineProps<BadgeProps>(), {
  variant: 'default',
  radius: 'md',
})
</script>

<template>
  <span :class="badgeVariants({ variant, radius, class: props.class })">
    <slot />
  </span>
</template>
