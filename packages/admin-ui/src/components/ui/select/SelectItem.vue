<script setup lang="ts">
import { SelectItem, SelectItemText } from 'reka-ui'
import { cn } from '@/lib/cn'

export interface SelectItemProps {
  value: string
  disabled?: boolean
  class?: string
}

const props = withDefaults(defineProps<SelectItemProps>(), {
  disabled: false,
})
</script>

<template>
  <SelectItem
    :value="value"
    :disabled="disabled"
    :class="
      cn(
        'relative flex w-full cursor-pointer select-none items-center rounded-md px-3 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-muted data-[highlighted]:text-foreground data-[state=checked]:bg-muted data-[state=checked]:font-medium data-[state=checked]:text-foreground',
        props.class,
      )
    "
  >
    <SelectItemText>
      <slot />
    </SelectItemText>
  </SelectItem>
</template>
