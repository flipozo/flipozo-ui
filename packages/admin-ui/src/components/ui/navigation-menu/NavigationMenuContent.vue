<script setup lang="ts">
import { NavigationMenuContent } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <NavigationMenuContent :class="cn('w-full p-4 sm:w-80', props.class)">
    <slot />
  </NavigationMenuContent>
</template>
