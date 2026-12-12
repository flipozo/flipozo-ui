<script setup lang="ts">
import {
  AutocompleteInput,
  AutocompleteRoot,
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxPortal,
  ComboboxViewport,
} from 'reka-ui'
import { cn } from '@/lib/cn'

export interface AutocompleteOption {
  value: string
  label: string
  disabled?: boolean
}

export interface AutocompleteProps {
  modelValue?: string
  options: AutocompleteOption[]
  placeholder?: string
  emptyText?: string
  disabled?: boolean
  id?: string
  class?: string
}

const props = withDefaults(defineProps<AutocompleteProps>(), {
  placeholder: 'Type to search...',
  emptyText: 'No suggestions.',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <AutocompleteRoot
    :model-value="modelValue"
    :disabled="disabled"
    :class="cn('relative w-full', props.class)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <ComboboxAnchor
      :class="
        cn(
          'flex h-9 w-full items-center rounded-lg border border-input bg-card px-3 text-sm focus-within:ring-2 focus-within:ring-ring',
          disabled && 'pointer-events-none cursor-not-allowed opacity-50',
        )
      "
    >
      <AutocompleteInput
        :id="id"
        :placeholder="placeholder"
        class="w-full bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
      />
    </ComboboxAnchor>

    <ComboboxPortal>
      <ComboboxContent
        position="popper"
        :side-offset="4"
        class="z-50 max-h-60 min-w-[var(--reka-combobox-trigger-width)] overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground"
      >
        <ComboboxViewport class="p-1">
          <ComboboxEmpty class="px-3 py-2 text-center text-xs text-muted-foreground">
            {{ emptyText }}
          </ComboboxEmpty>
          <ComboboxItem
            v-for="option in options"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
            class="relative flex cursor-pointer select-none items-center rounded-sm px-2.5 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-muted"
          >
            {{ option.label }}
          </ComboboxItem>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </AutocompleteRoot>
</template>
