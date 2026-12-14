<script setup lang="ts">
import { MenubarContent, MenubarPortal } from 'reka-ui'
import { cn } from '@/lib/cn'

defineOptions({ inheritAttrs: false })

const props = defineProps<{ class?: string }>()
</script>

<template>
  <MenubarPortal>
    <MenubarContent
      v-bind="$attrs"
      :side-offset="6"
      :class="
        cn(
          'z-50 min-w-44 overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground',
          props.class,
        )
      "
    >
      <slot />
    </MenubarContent>
  </MenubarPortal>
</template>
