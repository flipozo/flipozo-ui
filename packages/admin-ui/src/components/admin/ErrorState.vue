<script setup lang="ts">
import { AlertCircle } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    retryLabel?: string
    showRetry?: boolean
    class?: string
  }>(),
  {
    title: 'Something went wrong',
    description: 'We could not load this data. Please try again.',
    retryLabel: 'Retry',
    showRetry: true,
  },
)

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div
    role="alert"
    :class="
      cn(
        'flex flex-col items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 px-6 py-10 text-center',
        props.class,
      )
    "
  >
    <div
      class="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-destructive/15 text-destructive"
    >
      <AlertCircle class="h-5 w-5" aria-hidden="true" />
    </div>
    <h3 class="text-sm font-semibold text-foreground">{{ title }}</h3>
    <p v-if="description" class="mt-1 max-w-sm text-sm text-muted-foreground">
      {{ description }}
    </p>
    <div class="mt-4 flex items-center gap-2">
      <slot name="actions">
        <Button v-if="showRetry" variant="outline" size="sm" @click="emit('retry')">
          {{ retryLabel }}
        </Button>
      </slot>
    </div>
  </div>
</template>
