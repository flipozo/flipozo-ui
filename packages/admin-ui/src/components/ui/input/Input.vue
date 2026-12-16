<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/cn'

defineOptions({ inheritAttrs: false })

export interface InputProps {
  modelValue?: string | number
  type?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  invalid?: boolean
  maxlength?: number
  showCount?: boolean
  class?: string
}

const props = withDefaults(defineProps<InputProps>(), {
  type: 'text',
  disabled: false,
  readonly: false,
  invalid: false,
  showCount: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const currentLength = computed(() => String(props.modelValue ?? '').length)

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <input
    v-if="!showCount"
    v-bind="$attrs"
    :type="type"
    :value="modelValue ?? ''"
    :placeholder="placeholder"
    :maxlength="maxlength"
    :disabled="disabled"
    :readonly="readonly"
    :aria-invalid="invalid ? 'true' : undefined"
    :class="
      cn(
        'flex h-9 w-full rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted/50',
        invalid && 'border-destructive focus-visible:ring-destructive',
        props.class,
      )
    "
    @input="onInput"
  />
  <div v-else class="space-y-1">
    <input
      v-bind="$attrs"
      :type="type"
      :value="modelValue ?? ''"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :disabled="disabled"
      :readonly="readonly"
      :aria-invalid="invalid ? 'true' : undefined"
      :class="
        cn(
          'flex h-9 w-full rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted/50',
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
