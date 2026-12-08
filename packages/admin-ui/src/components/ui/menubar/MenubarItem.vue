<script setup lang="ts">
import { MenubarItem } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = defineProps<{ disabled?: boolean; class?: string }>()
const emit = defineEmits<{ select: [event: Event] }>()
</script>

<template>
  <MenubarItem
    :disabled="disabled"
    :class="
      cn(
        'relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-muted',
        props.class,
      )
    "
    @select="emit('select', $event)"
  >
    <slot />
  </MenubarItem>
</template>
