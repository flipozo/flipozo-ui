<script setup lang="ts">
import {
  TagsInputInput,
  TagsInputItem,
  TagsInputItemDelete,
  TagsInputItemText,
  TagsInputRoot,
} from 'reka-ui'
import { X } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: string[]
    placeholder?: string
    disabled?: boolean
    class?: string
  }>(),
  {
    modelValue: () => [],
    placeholder: 'Add tag...',
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()
</script>

<template>
  <TagsInputRoot
    :model-value="modelValue"
    :disabled="disabled"
    :class="
      cn(
        'flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-lg border border-input bg-card px-2.5 py-1.5 text-sm focus-within:ring-2 focus-within:ring-ring',
        disabled && 'cursor-not-allowed opacity-50',
        props.class,
      )
    "
    @update:model-value="emit('update:modelValue', $event)"
  >
    <TagsInputItem
      v-for="item in modelValue"
      :key="item"
      :value="item"
      class="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
    >
      <TagsInputItemText />
      <TagsInputItemDelete
        aria-label="Remove tag"
        class="rounded-xs p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
      >
        <X class="h-3 w-3" aria-hidden="true" />
      </TagsInputItemDelete>
    </TagsInputItem>

    <TagsInputInput
      :placeholder="placeholder"
      class="min-w-20 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
    />
  </TagsInputRoot>
</template>
