<script setup lang="ts">
import {
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperRoot,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from 'reka-ui'
import { cn } from '@/lib/cn'

export interface StepItem {
  step: number
  title: string
  description?: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    modelValue?: number
    steps: StepItem[]
    class?: string
  }>(),
  { modelValue: 1 },
)

const emit = defineEmits<{
  'update:modelValue': [step: number]
}>()
</script>

<template>
  <StepperRoot
    :model-value="modelValue"
    :class="cn('flex w-full items-start gap-2', props.class)"
    @update:model-value="emit('update:modelValue', Number($event ?? 1))"
  >
    <StepperItem
      v-for="(item, idx) in steps"
      :key="item.step"
      :step="item.step"
      :disabled="item.disabled"
      class="group relative flex flex-1 flex-col items-center text-center"
    >
      <StepperSeparator
        v-if="idx < steps.length - 1"
        class="absolute left-[calc(50%+18px)] right-[calc(-50%+18px)] top-4 h-0.5 bg-border group-data-[state=completed]:bg-primary"
      />
      <StepperTrigger
        class="relative z-10 flex flex-col items-center gap-1.5 rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <StepperIndicator
          class="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-xs font-semibold text-muted-foreground group-data-[state=active]:border-primary group-data-[state=active]:bg-primary group-data-[state=active]:text-primary-foreground group-data-[state=completed]:border-primary group-data-[state=completed]:bg-primary group-data-[state=completed]:text-primary-foreground"
        >
          {{ item.step }}
        </StepperIndicator>
        <StepperTitle class="text-xs font-medium text-foreground">
          {{ item.title }}
        </StepperTitle>
        <StepperDescription v-if="item.description" class="text-[11px] text-muted-foreground">
          {{ item.description }}
        </StepperDescription>
      </StepperTrigger>
    </StepperItem>
  </StepperRoot>
</template>
