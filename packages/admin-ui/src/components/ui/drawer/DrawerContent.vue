<script setup lang="ts">
import { computed, inject } from 'vue'
import { DrawerBackdrop, DrawerGrabber, DrawerPopup, DrawerPortal, DrawerViewport } from 'reka-ui'
import { cn } from '@/lib/cn'
import { DRAWER_DIRECTION_KEY, type DrawerDirection } from './context'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  direction?: DrawerDirection
  class?: string
}>()

const injectedDirection = inject(DRAWER_DIRECTION_KEY, undefined)
const resolvedDirection = computed<DrawerDirection>(
  () => props.direction ?? injectedDirection?.value ?? 'bottom',
)

const VIEWPORT_CLASSES: Record<DrawerDirection, string> = {
  bottom: 'items-end justify-center',
  top: 'items-start justify-center',
  left: 'items-stretch justify-start',
  right: 'items-stretch justify-end',
}

const POPUP_CLASSES: Record<DrawerDirection, string> = {
  bottom: 'w-full max-w-lg',
  top: 'w-full max-w-lg',
  left: 'h-full w-full max-w-sm',
  right: 'h-full w-full max-w-sm',
}
</script>

<template>
  <DrawerPortal>
    <DrawerBackdrop class="fixed inset-0 z-50 bg-black/50" />
    <DrawerViewport
      :class="
        cn('pointer-events-none fixed inset-0 z-50 flex', VIEWPORT_CLASSES[resolvedDirection])
      "
    >
      <DrawerPopup
        v-bind="$attrs"
        :class="
          cn(
            'pointer-events-auto flex flex-col gap-4 border border-border bg-card p-6 text-card-foreground focus:outline-none',
            POPUP_CLASSES[resolvedDirection],
            props.class,
          )
        "
      >
        <DrawerGrabber
          v-if="resolvedDirection === 'bottom' || resolvedDirection === 'top'"
          class="mx-auto h-1.5 w-12 rounded-full bg-border"
        />
        <slot />
      </DrawerPopup>
    </DrawerViewport>
  </DrawerPortal>
</template>
