<script setup lang="ts">
import { TimeFieldInput, TimeFieldRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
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
</script>

<template>
  <TimeFieldRoot
    :id="id"
    v-slot="{ segments }"
    :disabled="disabled"
    :locale="locale"
    :class="
      cn(
        'flex h-9 w-full items-center gap-0.5 rounded-md border border-input bg-card px-3 py-1.5 text-sm text-foreground focus-within:ring-2 focus-within:ring-ring',
        disabled && 'cursor-not-allowed opacity-50',
        props.class,
      )
    "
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
