<script setup lang="ts">
import { computed, provide } from 'vue'
import { DrawerRoot } from 'reka-ui'
import { DRAWER_DIRECTION_KEY, type DrawerDirection } from './context'

const open = defineModel<boolean>('open')
const props = withDefaults(defineProps<{ direction?: DrawerDirection; modal?: boolean }>(), {
  direction: 'bottom',
  modal: true,
})

const SWIPE_DIRECTION_MAP: Record<DrawerDirection, 'down' | 'up' | 'left' | 'right'> = {
  bottom: 'down',
  top: 'up',
  left: 'left',
  right: 'right',
}

const swipeDirection = computed(() => SWIPE_DIRECTION_MAP[props.direction])

provide(
  DRAWER_DIRECTION_KEY,
  computed(() => props.direction),
)
</script>

<template>
  <DrawerRoot v-model:open="open" :swipe-direction="swipeDirection" :modal="modal">
    <slot />
  </DrawerRoot>
</template>
