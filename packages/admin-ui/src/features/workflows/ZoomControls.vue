<script setup lang="ts">
import { RotateCcw, ZoomIn, ZoomOut } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: number
    min?: number
    max?: number
    step?: number
    class?: string
  }>(),
  {
    modelValue: 100,
    min: 25,
    max: 200,
    step: 10,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

function clamp(val: number): number {
  return Math.min(props.max, Math.max(props.min, val))
}

function zoomOut() {
  emit('update:modelValue', clamp(props.modelValue - props.step))
}

function zoomIn() {
  emit('update:modelValue', clamp(props.modelValue + props.step))
}

function resetZoom() {
  emit('update:modelValue', clamp(100))
}
</script>

<template>
  <div
    role="group"
    aria-label="Zoom controls"
    :class="
      cn(
        'inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1',
        props.class,
      )
    "
  >
    <Button
      variant="ghost"
      size="sm"
      :disabled="modelValue <= min"
      aria-label="Zoom out"
      @click="zoomOut"
    >
      <ZoomOut class="h-4 w-4" aria-hidden="true" />
    </Button>

    <button
      type="button"
      aria-label="Reset zoom to 100%"
      class="min-w-12 cursor-pointer rounded px-1.5 py-1 text-center text-xs font-medium text-foreground tabular-nums hover:bg-muted"
      @click="resetZoom"
    >
      {{ modelValue }}%
    </button>

    <Button
      variant="ghost"
      size="sm"
      :disabled="modelValue >= max"
      aria-label="Zoom in"
      @click="zoomIn"
    >
      <ZoomIn class="h-4 w-4" aria-hidden="true" />
    </Button>

    <Button
      variant="ghost"
      size="sm"
      :disabled="modelValue === 100"
      aria-label="Reset zoom"
      @click="resetZoom"
    >
      <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
    </Button>
  </div>
</template>
