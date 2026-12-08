<script setup lang="ts">
import { computed } from 'vue'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from 'reka-ui'
import { Check, ChevronsUpDown } from 'lucide-vue-next'
import { cn } from '@/lib/cn'

export interface ComboboxOption {
  value: string
  label: string
  disabled?: boolean
}

export interface ComboboxProps {
  modelValue?: string
  options: ComboboxOption[]
  placeholder?: string
  emptyText?: string
  disabled?: boolean
  id?: string
  class?: string
}

const props = withDefaults(defineProps<ComboboxProps>(), {
  placeholder: 'Select option...',
  emptyText: 'No matching results.',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const selectedLabel = computed(
  () => props.options.find((opt) => opt.value === props.modelValue)?.label ?? '',
)
</script>

<template>
  <ComboboxRoot
    :model-value="modelValue"
    :disabled="disabled"
    :class="cn('relative w-full', props.class)"
    @update:model-value="emit('update:modelValue', String($event ?? ''))"
  >
    <ComboboxAnchor
      class="flex h-9 w-full items-center justify-between rounded-md border border-input bg-card px-3 text-sm shadow-2xs focus-within:ring-2 focus-within:ring-ring"
    >
      <ComboboxInput
        :id="id"
        :display-value="() => selectedLabel"
        :placeholder="placeholder"
        class="w-full bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      />
      <ComboboxTrigger
        aria-label="Toggle options"
        class="ml-2 text-muted-foreground hover:text-foreground cursor-pointer"
      >
        <ChevronsUpDown class="h-4 w-4 shrink-0" aria-hidden="true" />
      </ComboboxTrigger>
    </ComboboxAnchor>

    <ComboboxPortal>
      <ComboboxContent
        position="popper"
        :side-offset="4"
        class="z-50 max-h-60 min-w-[var(--reka-combobox-trigger-width)] overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-md"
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
            class="relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-muted"
          >
            <ComboboxItemIndicator
              class="absolute left-2 flex h-3.5 w-3.5 items-center justify-center"
            >
              <Check class="h-4 w-4 text-primary" aria-hidden="true" />
            </ComboboxItemIndicator>
            <span>{{ option.label }}</span>
          </ComboboxItem>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
