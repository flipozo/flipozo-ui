<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Primitive, type PrimitiveProps } from 'reka-ui'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader } from '@lucide/vue'
import { cn } from '@/lib/cn'

defineOptions({ inheritAttrs: false })

const buttonVariants = cva(
  'relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-sm font-medium transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        secondary: 'bg-secondary text-secondary-foreground border border-border hover:bg-muted/80',
        outline: 'border border-border bg-card text-foreground hover:bg-muted',
        dashed:
          'border border-dashed border-border bg-card text-foreground hover:bg-muted hover:border-foreground/40',
        ghost: 'text-foreground hover:bg-muted',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-auto min-h-8 px-3 py-1.5 text-xs',
        md: 'h-auto min-h-[36px] px-4 py-[7px]',
        lg: 'h-auto min-h-10 px-5 py-2 text-base',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type ButtonVariants = VariantProps<typeof buttonVariants>

export interface ButtonProps extends PrimitiveProps {
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
  shortcut?: string
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  class?: string
}

const props = withDefaults(defineProps<ButtonProps>(), {
  as: 'button',
  variant: 'primary',
  size: 'md',
  loading: false,
  disabled: false,
  type: 'button',
})

const isDisabled = computed(() => props.disabled || props.loading)
const isButtonElement = computed(() => props.as === 'button' && !props.asChild)

function guardActivation(event: MouseEvent) {
  if (!isDisabled.value) return
  event.preventDefault()
  event.stopImmediatePropagation()
}

const buttonRef = ref<{ $el?: HTMLElement } | HTMLElement | null>(null)
const lockedWidth = ref<string | undefined>(undefined)

watch(
  () => props.loading,
  (isLoading) => {
    if (isLoading) {
      const el = (
        buttonRef.value && '$el' in buttonRef.value ? buttonRef.value.$el : buttonRef.value
      ) as HTMLElement | null
      if (el?.offsetWidth) {
        lockedWidth.value = `${el.offsetWidth}px`
      }
    } else {
      lockedWidth.value = undefined
    }
  },
  { flush: 'sync' },
)
</script>

<template>
  <Primitive
    ref="buttonRef"
    v-bind="
      isDisabled && !isButtonElement
        ? { ...$attrs, href: undefined, tabindex: -1, onClickCapture: guardActivation }
        : $attrs
    "
    :as="as"
    :as-child="asChild"
    :type="isButtonElement ? type : undefined"
    :disabled="isButtonElement ? isDisabled : undefined"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-busy="loading ? 'true' : undefined"
    :style="lockedWidth ? { minWidth: lockedWidth } : undefined"
    :class="cn(buttonVariants({ variant, size }), props.class)"
  >
    <span v-if="loading" class="absolute inset-0 flex items-center justify-center">
      <Loader class="animate-spin" aria-hidden="true" />
    </span>
    <span :class="cn('inline-flex items-center justify-center gap-1.5', loading && 'opacity-0')">
      <kbd
        v-if="shortcut"
        class="inline-flex items-center font-sans text-xs font-medium opacity-70"
      >
        {{ shortcut }}
      </kbd>
      <slot />
    </span>
  </Primitive>
</template>
