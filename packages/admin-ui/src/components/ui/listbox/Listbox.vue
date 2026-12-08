<script setup lang="ts">
import { ListboxContent, ListboxItem, ListboxItemIndicator, ListboxRoot } from 'reka-ui'
import { Check } from '@lucide/vue'
import { cn } from '@/lib/cn'

export interface ListboxOption {
  value: string
  label: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    modelValue?: string | string[]
    options: ListboxOption[]
    multiple?: boolean
    disabled?: boolean
    class?: string
  }>(),
  {
    multiple: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
}>()
</script>

<template>
  <ListboxRoot
    :model-value="modelValue"
    :multiple="multiple"
    :disabled="disabled"
    :class="cn('w-full rounded-lg border border-border bg-card p-1', props.class)"
    @update:model-value="emit('update:modelValue', $event as string | string[])"
  >
    <ListboxContent class="space-y-0.5">
      <ListboxItem
        v-for="opt in options"
        :key="opt.value"
        :value="opt.value"
        :disabled="opt.disabled"
        class="relative flex cursor-pointer select-none items-center rounded-md py-1.5 pl-8 pr-2 text-sm text-foreground outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-muted data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground"
      >
        <ListboxItemIndicator class="absolute left-2 flex h-4 w-4 items-center justify-center">
          <Check class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        </ListboxItemIndicator>
        <span>{{ opt.label }}</span>
      </ListboxItem>
    </ListboxContent>
  </ListboxRoot>
</template>
