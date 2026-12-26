<script setup lang="ts">
import { Card, CardFooter } from '@/components/ui/card'
import { PageHeader } from '@/components/admin'
import WizardStepper from './WizardStepper.vue'
import type { InstallerStep } from './types'

withDefaults(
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
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="title">
      <template v-if="$slots.actions" #actions>
        <slot name="actions" />
      </template>
    </PageHeader>

    <WizardStepper
      progress-label="Setup progress"
      :steps="steps"
      :current-step="currentStep"
      :progress="progress"
      :busy="busy"
      :allow-step-jump="allowStepJump"
      @update:current-step="emit('update:currentStep', $event)"
    >
      <template #empty><slot name="empty">No setup steps available.</slot></template>
    </WizardStepper>
    <div v-if="steps.length" class="grid gap-6" :class="{ 'lg:grid-cols-3': $slots.summary }">
      <Card :class="$slots.summary ? 'lg:col-span-2' : undefined">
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
