<script setup lang="ts">
import {
  EditableArea,
  EditableCancelTrigger,
  EditableEditTrigger,
  EditableInput,
  EditablePreview,
  EditableRoot,
  EditableSubmitTrigger,
} from 'reka-ui'
import { Check, Pencil, X } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
    disabled?: boolean
    class?: string
  }>(),
  {
    placeholder: 'Click to edit...',
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: [value: string | undefined]
}>()
</script>

<template>
  <EditableRoot
    v-slot="{ isEditing }"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :class="cn('flex items-center gap-2', props.class)"
    @update:model-value="emit('update:modelValue', $event)"
    @submit="emit('submit', $event)"
  >
    <EditableArea class="flex-1 text-sm text-foreground">
      <EditablePreview class="rounded px-2 py-1 hover:bg-muted cursor-text" />
      <EditableInput
        class="h-8 w-full rounded-md border border-input bg-card px-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </EditableArea>

    <EditableEditTrigger
      v-if="!isEditing"
      aria-label="Edit value"
      class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
    >
      <Pencil class="h-3.5 w-3.5" aria-hidden="true" />
    </EditableEditTrigger>
    <div v-else class="flex items-center gap-1">
      <EditableSubmitTrigger
        aria-label="Save value"
        class="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary-hover cursor-pointer"
      >
        <Check class="h-3.5 w-3.5" aria-hidden="true" />
      </EditableSubmitTrigger>
      <EditableCancelTrigger
        aria-label="Cancel edit"
        class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-muted cursor-pointer"
      >
        <X class="h-3.5 w-3.5" aria-hidden="true" />
      </EditableCancelTrigger>
    </div>
  </EditableRoot>
</template>
