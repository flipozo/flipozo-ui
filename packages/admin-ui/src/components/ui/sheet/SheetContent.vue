<script setup lang="ts">
import { DialogClose, DialogContent, DialogOverlay, DialogPortal } from 'reka-ui'
import { X } from '@lucide/vue'
import { cn } from '@/lib/cn'

defineOptions({ inheritAttrs: false })

export interface SheetContentProps {
  side?: 'right' | 'left' | 'top' | 'bottom'
  showClose?: boolean
  class?: string
}

const props = withDefaults(defineProps<SheetContentProps>(), {
  side: 'right',
  showClose: true,
})

const sideClasses: Record<NonNullable<SheetContentProps['side']>, string> = {
  right: 'inset-y-0 right-0 h-full w-full max-w-md border-l',
  left: 'inset-y-0 left-0 h-full w-full max-w-xs border-r',
  top: 'inset-x-0 top-0 w-full border-b',
  bottom: 'inset-x-0 bottom-0 w-full border-t',
}
</script>

<template>
  <DialogPortal>
    <DialogOverlay class="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
    <DialogContent
      v-bind="$attrs"
      :class="
        cn(
          'fixed z-50 flex flex-col gap-4 border-border bg-card p-6 text-card-foreground focus:outline-none',
          sideClasses[side],
          props.class,
        )
      "
    >
      <slot />
      <DialogClose
        v-if="showClose"
        aria-label="Close panel"
        class="absolute right-4 top-4 rounded-sm p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <X class="h-4 w-4" aria-hidden="true" />
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
