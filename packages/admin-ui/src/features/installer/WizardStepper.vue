<script setup lang="ts">
import { computed, watch } from 'vue'
import { Check } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { InstallerStep } from './types'
const props = withDefaults(
  defineProps<{
    title?: string
    progressLabel?: string
    steps: InstallerStep[]
    currentStep: number
    progress: number
    busy?: boolean
    allowStepJump?: boolean
  }>(),
  { title: 'Setup Wizard', allowStepJump: true },
)
const emit = defineEmits<{ 'update:currentStep': [step: number] }>()
const current = computed(() =>
  Math.min(
    props.steps.length,
    Math.max(1, Number.isFinite(props.currentStep) ? Math.trunc(props.currentStep) : 1),
  ),
)
watch(
  [current, () => props.currentStep],
  ([step, requested]) => {
    if (step && step !== requested) emit('update:currentStep', step)
  },
  { immediate: true },
)
const clampedProgress = computed(() =>
  Math.min(100, Math.max(0, Number.isFinite(props.progress) ? Math.round(props.progress) : 0)),
)

const activeStep = computed(() => props.steps[current.value - 1])

function canJumpTo(stepNumber: number): boolean {
  return !props.busy && props.allowStepJump && stepNumber < current.value
}

function handleStepClick(stepNumber: number) {
  if (canJumpTo(stepNumber)) {
    emit('update:currentStep', stepNumber)
  }
}
</script>
<template>
  <Card v-if="!steps.length"
    ><CardContent class="pt-5" role="status"
      ><slot name="empty">No steps available.</slot></CardContent
    ></Card
  >
  <Card v-else>
    <CardHeader class="pb-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle>{{ title }}</CardTitle>
          <CardDescription v-if="activeStep" role="status" aria-atomic="true" class="tabular-nums">
            Step {{ current }} of {{ steps.length }} — {{ activeStep.description }}
          </CardDescription>
        </div>
        <Badge :variant="clampedProgress >= 100 ? 'default' : 'outline'" class="tabular-nums">
          {{ clampedProgress }}% Complete
        </Badge>
      </div>
    </CardHeader>
    <CardContent class="space-y-4">
      <Progress :model-value="clampedProgress" :aria-label="progressLabel ?? title + ' progress'" />
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          v-for="(step, idx) in steps"
          :key="step.id"
          type="button"
          :disabled="!canJumpTo(idx + 1)"
          :aria-current="current === idx + 1 ? 'step' : undefined"
          class="flex items-start gap-3 rounded-lg border p-3 text-left transition-colors disabled:cursor-default"
          :class="
            current === idx + 1
              ? 'border-primary bg-muted/50 text-foreground'
              : idx + 1 < current
                ? canJumpTo(idx + 1)
                  ? 'cursor-pointer border-border bg-card text-muted-foreground hover:bg-muted/30 hover:text-foreground'
                  : 'border-border bg-card text-muted-foreground'
                : 'border-border bg-card text-muted-foreground opacity-80'
          "
          @click="handleStepClick(idx + 1)"
        >
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums"
            :class="
              current === idx + 1 || idx + 1 < current || clampedProgress >= 100
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground'
            "
          >
            <Check v-if="idx + 1 < current" class="size-3.5" aria-hidden="true" />
            <template v-else>{{ idx + 1 }}</template>
          </span>
          <div class="min-w-0">
            <p class="text-sm font-semibold text-title">{{ step.title }}</p>
            <p class="truncate text-xs text-muted-foreground">{{ step.description }}</p>
          </div>
        </button>
      </div>
    </CardContent>
  </Card>
</template>
