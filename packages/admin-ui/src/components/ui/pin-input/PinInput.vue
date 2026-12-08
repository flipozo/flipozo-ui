<script setup lang="ts">
import { PinInputInput, PinInputRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: string[]
    length?: number
    mask?: boolean
    otp?: boolean
    disabled?: boolean
    placeholder?: string
    class?: string
  }>(),
  {
    modelValue: () => [],
    length: 6,
    mask: false,
    otp: false,
    disabled: false,
    placeholder: '○',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  complete: [value: string[]]
}>()
</script>

<template>
  <PinInputRoot
    :model-value="modelValue"
    :mask="mask"
    :otp="otp"
    :disabled="disabled"
    :placeholder="placeholder"
    :class="cn('flex items-center gap-2', props.class)"
    @update:model-value="emit('update:modelValue', $event)"
    @complete="emit('complete', $event)"
  >
    <PinInputInput
      v-for="(id, index) in length"
      :key="id"
      :index="index"
      class="h-10 w-10 rounded-md border border-input bg-card text-center text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
    />
  </PinInputRoot>
</template>
