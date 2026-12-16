<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/cn'

defineOptions({ inheritAttrs: false })

export interface TextareaProps {
  modelValue?: string
  placeholder?: string
  rows?: number
  disabled?: boolean
  readonly?: boolean
  invalid?: boolean
  maxlength?: number
  showCount?: boolean
  class?: string
}

const props = withDefaults(defineProps<TextareaProps>(), {
  rows: 3,
  disabled: false,
  readonly: false,
  invalid: false,
  showCount: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const currentLength = computed(() => (props.modelValue ?? '').length)

function onInput(event: Event) {
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <textarea
    v-if="!showCount"
    v-bind="$attrs"
    :value="modelValue ?? ''"
    :placeholder="placeholder"
    :rows="rows"
    :maxlength="maxlength"
    :disabled="disabled"
    :readonly="readonly"
    :aria-invalid="invalid ? 'true' : undefined"
    :class="
      cn(
        'flex min-h-20 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted/50',
        invalid && 'border-destructive focus-visible:ring-destructive',
        props.class,
      )
    "
    @input="onInput"
  />
  <div v-else class="space-y-1">
    <textarea
      v-bind="$attrs"
      :value="modelValue ?? ''"
      :placeholder="placeholder"
      :rows="rows"
      :maxlength="maxlength"
      :disabled="disabled"
      :readonly="readonly"
      :aria-invalid="invalid ? 'true' : undefined"
      :class="
        cn(
          'flex min-h-20 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted/50',
          invalid && 'border-destructive focus-visible:ring-destructive',
          props.class,
        )
      "
      @input="onInput"
    />
    <p class="text-right text-xs text-muted-foreground tabular-nums" aria-live="polite">
      {{ maxlength !== undefined ? `${currentLength} / ${maxlength}` : currentLength }}
    </p>
  </div>
</template>
