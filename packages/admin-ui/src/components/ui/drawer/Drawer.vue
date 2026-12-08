<script setup lang="ts">
import { DrawerRoot } from 'reka-ui'

const open = defineModel<boolean>('open')
defineProps<{ direction?: 'top' | 'bottom' | 'left' | 'right' }>()
</script>

<template>
  <DrawerRoot v-model:open="open" :direction="direction">
    <slot />
  </DrawerRoot>
</template>
