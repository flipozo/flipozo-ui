<script setup lang="ts">
import { RatingItem, RatingItemIndicator, RatingRoot } from 'reka-ui'
import { Star } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: number
    length?: number
    disabled?: boolean
    readonly?: boolean
    class?: string
  }>(),
  {
    modelValue: 0,
    length: 5,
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
    :class="cn('inline-flex items-center gap-1', props.class)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <RatingItem
      v-for="item in length"
      :key="item"
      v-slot="{ steps }"
      :item="item"
      class="rounded p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
    >
      <RatingItemIndicator
        v-for="step in steps"
        :key="step"
        :step="step"
        :aria-label="`${item} of ${length}`"
        class="inline-flex rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Star
          :class="
            cn(
              'h-4 w-4 transition-colors',
              item <= (modelValue ?? 0) ? 'fill-warning text-warning' : 'text-muted-foreground/40',
            )
          "
          aria-hidden="true"
        />
      </RatingItemIndicator>
    </RatingItem>
  </RatingRoot>
</template>
