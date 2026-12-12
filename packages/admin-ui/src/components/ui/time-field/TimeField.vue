<script setup lang="ts">
import { computed } from 'vue'
import { TimeFieldInput, TimeFieldRoot, type TimeValue } from 'reka-ui'
import { parseTime } from '@internationalized/date'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    disabled?: boolean
    locale?: string
    id?: string
    class?: string
  }>(),
  {
    disabled: false,
    locale: 'en-US',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const parsedValue = computed(() => {
  if (!props.modelValue) return undefined
  try {
    return parseTime(props.modelValue)
  } catch {
    return undefined
  }
})

function onUpdate(val: TimeValue | undefined) {
  emit('update:modelValue', val ? val.toString() : '')
}
</script>

<template>
  <TimeFieldRoot
    :id="id"
    v-slot="{ segments }"
    :model-value="parsedValue"
    :disabled="disabled"
    :locale="locale"
    :class="
      cn(
        'flex h-9 w-full items-center gap-0.5 rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground focus-within:ring-2 focus-within:ring-ring',
        disabled && 'cursor-not-allowed opacity-50',
        props.class,
      )
    "
    @update:model-value="onUpdate"
  >
    <template v-for="item in segments" :key="item.part">
      <TimeFieldInput
        v-if="item.part === 'literal'"
        :part="item.part"
        class="text-muted-foreground"
      >
        {{ item.value }}
      </TimeFieldInput>
      <TimeFieldInput
        v-else
        :part="item.part"
        class="rounded px-0.5 tabular-nums focus:bg-accent focus:outline-none"
      >
        {{ item.value }}
      </TimeFieldInput>
    </template>
  </TimeFieldRoot>
</template>
