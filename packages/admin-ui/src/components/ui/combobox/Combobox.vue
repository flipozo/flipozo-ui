<script setup lang="ts">
import { computed, ref } from 'vue'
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
import { Check, ChevronsUpDown, X } from '@lucide/vue'
import { cn } from '@/lib/cn'

export interface ComboboxOption {
  value: string
  label: string
  disabled?: boolean
}

export interface ComboboxProps {
  modelValue?: string | string[]
  options: ComboboxOption[]
  multiple?: boolean
  placeholder?: string
  emptyText?: string
  disabled?: boolean
  id?: string
  class?: string
}

const props = withDefaults(defineProps<ComboboxProps>(), {
  multiple: false,
  placeholder: 'Select option...',
  emptyText: 'No matching results.',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
}>()

const searchTerm = ref('')

const selectedArray = computed<string[]>(() => {
  if (!props.multiple) return []
  return Array.isArray(props.modelValue) ? props.modelValue : []
})

const selectedLabel = computed(() => {
  if (props.multiple) return ''
  return props.options.find((opt) => opt.value === props.modelValue)?.label ?? ''
})

function labelFor(value: string): string {
  return props.options.find((opt) => opt.value === value)?.label ?? value
}

function handleModelUpdate(val: unknown) {
  if (props.multiple) {
    const arr = Array.isArray(val) ? val.map((v) => String(v)) : []
    emit('update:modelValue', arr)
    searchTerm.value = ''
    return
  }
  emit('update:modelValue', String(val ?? ''))
}

function removeValue(value: string) {
  if (props.disabled || !props.multiple) return
  emit(
    'update:modelValue',
    selectedArray.value.filter((v) => v !== value),
  )
}

function handleBackspace(event: KeyboardEvent) {
  if (!props.multiple || props.disabled) return
  const inputEl = event.target as HTMLInputElement | null
  const text = inputEl?.value ?? searchTerm.value
  if (text.length === 0 && selectedArray.value.length > 0) {
    emit('update:modelValue', selectedArray.value.slice(0, -1))
  }
}
</script>

<template>
  <ComboboxRoot
    :model-value="multiple ? selectedArray : (modelValue as string | undefined)"
    :multiple="multiple"
    :disabled="disabled"
    :class="cn('relative w-full', props.class)"
    @update:model-value="handleModelUpdate"
  >
    <ComboboxAnchor
      :class="
        cn(
          'flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-lg border border-input bg-card px-3 py-1 text-sm focus-within:ring-2 focus-within:ring-ring',
          disabled && 'pointer-events-none cursor-not-allowed opacity-50',
        )
      "
    >
      <template v-if="multiple && selectedArray.length > 0">
        <span
          v-for="val in selectedArray"
          :key="val"
          class="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground"
        >
          <span>{{ labelFor(val) }}</span>
          <button
            type="button"
            :disabled="disabled"
            :aria-label="`Remove ${labelFor(val)}`"
            class="cursor-pointer rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            @click.stop="removeValue(val)"
          >
            <X class="h-3 w-3" aria-hidden="true" />
          </button>
        </span>
      </template>

      <ComboboxInput
        :id="id"
        :display-value="multiple ? () => searchTerm : () => selectedLabel"
        :placeholder="multiple && selectedArray.length > 0 ? '' : placeholder"
        class="min-w-20 flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
        @input="searchTerm = ($event.target as HTMLInputElement).value"
        @keydown.backspace="handleBackspace"
      />
      <ComboboxTrigger
        aria-label="Toggle options"
        class="ml-auto text-muted-foreground hover:text-foreground disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
      >
        <ChevronsUpDown class="h-4 w-4 shrink-0" aria-hidden="true" />
      </ComboboxTrigger>
    </ComboboxAnchor>

    <ComboboxPortal>
      <ComboboxContent
        position="popper"
        :side-offset="4"
        class="z-50 max-h-60 min-w-[var(--reka-combobox-trigger-width)] overflow-hidden rounded-md border border-border bg-popover text-popover-foreground"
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
