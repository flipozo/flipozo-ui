<script setup lang="ts">
import { DrawerDescription, DrawerTitle } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ title?: string; description?: string; class?: string }>()
</script>

<template>
  <div :class="cn('flex flex-col gap-1.5 text-left', props.class)">
    <DrawerTitle v-if="title" class="text-lg font-semibold leading-none">
      {{ title }}
    </DrawerTitle>
    <DrawerDescription v-if="description" class="text-sm text-muted-foreground">
      {{ description }}
    </DrawerDescription>
    <slot />
  </div>
</template>
