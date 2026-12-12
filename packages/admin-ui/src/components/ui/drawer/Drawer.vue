<script setup lang="ts">
import { computed, provide } from 'vue'
import { DrawerRoot } from 'reka-ui'
import { DRAWER_DIRECTION_KEY, type DrawerDirection } from './context'

const open = defineModel<boolean>('open')
const props = withDefaults(defineProps<{ direction?: DrawerDirection }>(), {
  direction: 'bottom',
})

provide(
  DRAWER_DIRECTION_KEY,
  computed(() => props.direction),
)
</script>

<template>
  <DrawerRoot v-model:open="open" :direction="direction">
    <slot />
  </DrawerRoot>
</template>
