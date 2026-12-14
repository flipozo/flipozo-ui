<script setup lang="ts">
import { RatingItem, RatingItemIndicator, RatingRoot } from 'reka-ui'
import { Star } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: number
    length?: number
    emptyStyle?: 'outline' | 'filled'
    disabled?: boolean
    readonly?: boolean
    class?: string
  }>(),
  {
    modelValue: 0,
    length: 5,
    emptyStyle: 'outline',
    disabled: false,
    readonly: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()
</script>

<template>
  <RatingRoot
    :model-value="modelValue"
    :length="length"
    :disabled="disabled"
    :readonly="readonly"
    :class="cn('inline-flex items-center gap-0.5', props.class)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <RatingItem
      v-for="item in length"
      :key="item"
      v-slot="{ steps }"
      :item="item"
      class="inline-flex items-center justify-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
    >
      <RatingItemIndicator
        v-for="step in steps"
        :key="step"
        :step="step"
        :aria-label="`${item} of ${length}`"
        :class="
          cn(
            'inline-flex items-center justify-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            disabled ? 'cursor-not-allowed' : readonly ? 'cursor-default' : 'cursor-pointer',
          )
        "
      >
        <Star
          :class="
            cn(
              'h-4 w-4 transition-colors',
              item <= (modelValue ?? 0)
                ? 'fill-[#f5b849] text-[#f5b849]'
                : emptyStyle === 'filled'
                  ? 'fill-[#e2e5ea] text-[#e2e5ea]'
                  : 'text-muted-foreground/40',
            )
          "
          aria-hidden="true"
        />
      </RatingItemIndicator>
    </RatingItem>
  </RatingRoot>
</template>
