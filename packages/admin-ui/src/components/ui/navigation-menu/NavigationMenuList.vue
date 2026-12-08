<script setup lang="ts">
import { NavigationMenuList } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <NavigationMenuList :class="cn('flex list-none items-center gap-1', props.class)">
    <slot />
  </NavigationMenuList>
</template>
