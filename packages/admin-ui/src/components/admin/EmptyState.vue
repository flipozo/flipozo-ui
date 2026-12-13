<script setup lang="ts">
import type { Component } from 'vue'
import { Inbox } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    icon?: Component
    class?: string
  }>(),
  {
    title: 'No results found',
    description: 'Try adjusting your search or filter criteria.',
  },
)
</script>

<template>
  <div
    :class="
      cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/50 px-6 py-12 text-center',
        props.class,
      )
    "
  >
    <div
      class="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground"
    >
      <component :is="icon || Inbox" class="h-5 w-5" aria-hidden="true" />
    </div>
    <h3 class="text-sm font-semibold text-foreground">{{ title }}</h3>
    <p v-if="description" class="mt-1 max-w-sm text-sm text-muted-foreground">
      {{ description }}
    </p>
    <div v-if="$slots.actions" class="mt-4 flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
