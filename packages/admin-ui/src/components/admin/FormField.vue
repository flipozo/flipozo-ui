<script setup lang="ts">
import { computed, useId } from 'vue'
import { cn } from '@/lib/cn'

export interface FormFieldProps {
  label?: string
  forId?: string
  required?: boolean
  help?: string
  error?: string
  class?: string
}

const props = withDefaults(defineProps<FormFieldProps>(), {
  required: false,
})

const generatedId = useId()
const fieldId = computed(() => props.forId ?? `field-${generatedId}`)
const helpId = computed(() => (props.help && !props.error ? `${fieldId.value}-help` : undefined))
const errorId = computed(() => (props.error ? `${fieldId.value}-error` : undefined))
const describedBy = computed(
  () => [errorId.value, helpId.value].filter(Boolean).join(' ') || undefined,
)
</script>

<template>
  <div :class="cn('space-y-1.5', props.class)">
    <label v-if="label" :for="fieldId" class="block text-sm font-medium text-foreground">
      {{ label }}
      <span v-if="required" class="ml-0.5 text-destructive" aria-hidden="true">*</span>
    </label>

    <slot
      :id="fieldId"
      :invalid="Boolean(error)"
      :required="required"
      :described-by="describedBy"
    />

    <p v-if="error" :id="errorId" role="alert" class="text-xs font-medium text-destructive">
      {{ error }}
    </p>
    <p v-else-if="help" :id="helpId" class="text-xs text-muted-foreground">
      {{ help }}
    </p>
  </div>
</template>
