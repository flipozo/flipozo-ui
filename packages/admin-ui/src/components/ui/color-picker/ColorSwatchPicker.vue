<script setup lang="ts">
import {
  ColorSwatchPickerItem,
  ColorSwatchPickerItemIndicator,
  ColorSwatchPickerItemSwatch,
  ColorSwatchPickerRoot,
  colorToHex,
  type Color,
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

function onUpdate(val: Color | string | (Color | string)[] | undefined) {
  const first = Array.isArray(val) ? val[0] : val
  if (!first) {
    emit('update:modelValue', '')
    return
  }
  emit('update:modelValue', typeof first === 'string' ? first : colorToHex(first))
}
</script>

<template>
  <ColorSwatchPickerRoot
    :model-value="modelValue"
    :class="cn('flex flex-wrap items-center gap-2', props.class)"
    @update:model-value="onUpdate"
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
      <ColorSwatchPickerItemIndicator
        class="absolute inset-0 flex items-center justify-center text-white"
      >
        <Check class="h-3.5 w-3.5" aria-hidden="true" />
      </ColorSwatchPickerItemIndicator>
    </ColorSwatchPickerItem>
  </ColorSwatchPickerRoot>
</template>
