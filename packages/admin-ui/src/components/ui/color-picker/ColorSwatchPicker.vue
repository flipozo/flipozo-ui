<script setup lang="ts">
import {
  ColorSwatchPickerItem,
  ColorSwatchPickerItemIndicator,
  ColorSwatchPickerItemSwatch,
  ColorSwatchPickerRoot,
} from 'reka-ui'
import { Check } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    colors?: string[]
    class?: string
  }>(),
  {
    colors: () => ['#253241', '#4f46e5', '#2563eb', '#166534', '#b91c1c', '#92400e'],
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <ColorSwatchPickerRoot
    :model-value="modelValue"
    :class="cn('flex flex-wrap items-center gap-2', props.class)"
    @update:model-value="emit('update:modelValue', $event ? String($event) : '')"
  >
    <ColorSwatchPickerItem
      v-for="c in colors"
      :key="c"
      :value="c"
      class="relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:ring-2 data-[state=checked]:ring-ring"
    >
      <ColorSwatchPickerItemSwatch
        class="h-full w-full rounded-[5px]"
        :style="{ backgroundColor: c }"
      />
      <ColorSwatchPickerItemIndicator class="absolute inset-0 flex items-center justify-center text-white">
        <Check class="h-3.5 w-3.5" aria-hidden="true" />
      </ColorSwatchPickerItemIndicator>
    </ColorSwatchPickerItem>
  </ColorSwatchPickerRoot>
</template>
