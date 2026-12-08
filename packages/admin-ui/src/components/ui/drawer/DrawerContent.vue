<script setup lang="ts">
import { DrawerBackdrop, DrawerGrabber, DrawerPopup, DrawerPortal, DrawerViewport } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <DrawerPortal>
    <DrawerBackdrop class="fixed inset-0 z-50 bg-black/50" />
    <DrawerViewport class="fixed inset-0 z-50 flex items-end justify-center">
      <DrawerPopup
        :class="
          cn(
            'flex w-full max-w-lg flex-col gap-4 rounded-t-xl border border-border bg-card p-6 text-card-foreground focus:outline-none',
            props.class,
          )
        "
      >
        <DrawerGrabber class="mx-auto h-1.5 w-12 rounded-full bg-border" />
        <slot />
      </DrawerPopup>
    </DrawerViewport>
  </DrawerPortal>
</template>
