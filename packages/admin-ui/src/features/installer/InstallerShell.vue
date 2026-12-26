<script setup lang="ts">
import { computed } from 'vue'
import { Check } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { PageHeader } from '@/components/admin'
import type { InstallerStep } from './types'

const props = withDefaults(
  defineProps<{
    title?: string
    steps: InstallerStep[]
    currentStep: number
    progress: number
    busy?: boolean
    allowStepJump?: boolean
  }>(),
  {
    title: 'Script Installer',
    busy: false,
    allowStepJump: true,
  },
)

const emit = defineEmits<{
  'update:currentStep': [step: number]
}>()

const clampedProgress = computed(() => Math.min(100, Math.max(0, Math.round(props.progress))))

const activeStep = computed(() => props.steps[props.currentStep - 1])

function canJumpTo(stepNumber: number): boolean {
  return !props.busy && props.allowStepJump && stepNumber < props.currentStep
}

function handleStepClick(stepNumber: number) {
  if (canJumpTo(stepNumber)) {
    emit('update:currentStep', stepNumber)
  }
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="title">
      <template v-if="$slots.actions" #actions>
        <slot name="actions" />
      </template>
    </PageHeader>

    <Card>
      <CardHeader class="pb-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Setup Wizard</CardTitle>
            <CardDescription v-if="activeStep" class="tabular-nums">
              Step {{ currentStep }} of {{ steps.length }} — {{ activeStep.description }}
            </CardDescription>
          </div>
          <Badge :variant="clampedProgress >= 100 ? 'default' : 'outline'" class="tabular-nums">
            {{ clampedProgress }}% Complete
          </Badge>
        </div>
      </CardHeader>
      <CardContent class="space-y-4">
        <Progress :model-value="clampedProgress" />
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            v-for="(step, idx) in steps"
            :key="step.id"
            type="button"
            :disabled="!canJumpTo(idx + 1)"
            :aria-current="currentStep === idx + 1 ? 'step' : undefined"
            class="flex items-start gap-3 rounded-lg border p-3 text-left transition-colors disabled:cursor-default"
            :class="
              currentStep === idx + 1
                ? 'border-primary bg-muted/50 text-foreground'
                : idx + 1 < currentStep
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
                currentStep === idx + 1 || idx + 1 < currentStep || clampedProgress >= 100
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              "
            >
              <Check v-if="idx + 1 < currentStep" class="size-3.5" aria-hidden="true" />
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

    <div class="grid gap-6 lg:grid-cols-3">
      <Card class="lg:col-span-2">
        <slot />
        <CardFooter
          v-if="$slots.footer"
          class="flex-wrap justify-between gap-2 border-t border-border pt-4"
        >
          <slot name="footer" />
        </CardFooter>
      </Card>

      <div v-if="$slots.summary" class="space-y-6">
        <slot name="summary" />
      </div>
    </div>
  </div>
</template>
