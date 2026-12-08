<script setup lang="ts">
import { SelectRoot } from 'reka-ui'

export interface SelectProps {
  modelValue?: string
  defaultValue?: string
  disabled?: boolean
  name?: string
}

defineProps<SelectProps>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <SelectRoot
    :model-value="modelValue"
    :default-value="defaultValue"
    :disabled="disabled"
    :name="name"
    @update:model-value="emit('update:modelValue', String($event ?? ''))"
  >
    <slot />
  </SelectRoot>
</template>
