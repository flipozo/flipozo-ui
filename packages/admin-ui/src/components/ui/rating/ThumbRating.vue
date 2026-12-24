<script setup lang="ts">
import { ThumbsDown, ThumbsUp } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export type ThumbRatingValue = 'up' | 'down' | null

const props = withDefaults(
  defineProps<{
    modelValue?: ThumbRatingValue
    label?: string
    yesLabel?: string
    noLabel?: string
    disabled?: boolean
    class?: string
  }>(),
  {
    modelValue: null,
    label: 'Was this page helpful?',
    yesLabel: 'Yes',
    noLabel: 'No',
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: ThumbRatingValue]
}>()

function select(value: 'up' | 'down') {
  if (props.disabled) return
  emit('update:modelValue', props.modelValue === value ? null : value)
}
</script>

<template>
  <div :class="cn('inline-flex flex-wrap items-center justify-center gap-3', props.class)">
    <span v-if="label" class="text-sm text-foreground">{{ label }}</span>
    <div
      class="inline-flex items-center gap-2"
      role="group"
      :aria-label="label || 'Helpful rating'"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        :disabled="disabled"
        :aria-pressed="modelValue === 'up'"
        :class="
          cn(
            modelValue === 'up'
              ? 'border-success bg-success text-success-foreground hover:bg-success/90 hover:text-success-foreground'
              : 'border-success/40 bg-success-subtle/60 text-success hover:bg-success-subtle hover:text-success',
          )
        "
        @click="select('up')"
      >
        <ThumbsUp class="h-4 w-4" aria-hidden="true" />
        {{ yesLabel }}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        :disabled="disabled"
        :aria-pressed="modelValue === 'down'"
        :class="
          cn(
            modelValue === 'down'
              ? 'border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:text-destructive-foreground'
              : 'border-destructive/40 bg-destructive-subtle/60 text-destructive hover:bg-destructive-subtle hover:text-destructive',
          )
        "
        @click="select('down')"
      >
        <ThumbsDown class="h-4 w-4" aria-hidden="true" />
        {{ noLabel }}
      </Button>
    </div>
  </div>
</template>
