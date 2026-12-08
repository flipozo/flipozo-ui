<script setup lang="ts">
import { NavigationMenuLink } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ href?: string; active?: boolean; class?: string }>()
</script>

<template>
  <NavigationMenuLink
    :href="href"
    :active="active"
    :class="
      cn(
        'block select-none rounded-md p-2 text-sm leading-none no-underline outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring',
        props.class,
      )
    "
  >
    <slot />
  </NavigationMenuLink>
</template>
