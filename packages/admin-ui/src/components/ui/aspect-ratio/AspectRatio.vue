<script setup lang="ts">
import { AspectRatio as RekaAspectRatio } from 'reka-ui'

withDefaults(defineProps<{ ratio?: number }>(), {
  ratio: 16 / 9,
})
</script>

<template>
  <RekaAspectRatio :ratio="ratio">
    <slot />
  </RekaAspectRatio>
</template>
