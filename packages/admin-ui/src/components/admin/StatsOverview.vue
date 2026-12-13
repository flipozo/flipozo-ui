<script setup lang="ts">
import { RadioGroupRoot, RadioGroupItem } from 'reka-ui'
import type { Component } from 'vue'
import { cn } from '@/lib/cn'

export interface StatOverviewItem {
  id: string
  label: string
  value: string | number
  comparison?: string
  icon?: Component
  iconClass?: string
}

export interface StatRangeOption {
  label: string
  value: string
}

withDefaults(
  defineProps<{
    title: string
    items: StatOverviewItem[]
    ranges?: StatRangeOption[]
    modelValue?: string
    reportLabel?: string
    reportHref?: string
    class?: string
  }>(),
  {
    ranges: () => [
      { label: 'Today', value: 'today' },
      { label: 'Last 7 days', value: '7d' },
      { label: 'Last 30 days', value: '30d' },
      { label: 'This month', value: 'month' },
      { label: 'All Time', value: 'all' },
    ],
    modelValue: 'today',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  reportClick: []
}>()
</script>

<template>
  <section :class="cn('overflow-hidden rounded-lg border border-border bg-card', $props.class)">
    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-3"
    >
      <h2 class="text-sm font-semibold text-title">{{ title }}</h2>

      <RadioGroupRoot
        v-if="ranges.length > 0"
        :model-value="modelValue"
        aria-label="Stats time range"
        class="inline-flex flex-wrap items-center rounded-lg bg-muted p-0.5"
        @update:model-value="emit('update:modelValue', String($event))"
      >
        <RadioGroupItem
          v-for="range in ranges"
          :key="range.value"
          :value="range.value"
          :class="
            cn(
              'h-7 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap',
              modelValue === range.value
                ? 'bg-card text-title shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )
          "
        >
          {{ range.label }}
        </RadioGroupItem>
      </RadioGroupRoot>
    </div>

    <div class="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="item in items"
        :key="item.id"
        class="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-4"
      >
        <div class="flex items-start gap-3">
          <div
            v-if="item.icon"
            :class="
              cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground',
                item.iconClass,
              )
            "
          >
            <component :is="item.icon" class="h-5 w-5" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <p class="truncate text-xs font-medium text-muted-foreground">{{ item.label }}</p>
            <p class="mt-0.5 text-xl font-semibold text-title tabular-nums">{{ item.value }}</p>
          </div>
        </div>

        <p v-if="item.comparison" class="text-xs font-medium text-foreground">
          {{ item.comparison }}
        </p>
      </div>
    </div>

    <div v-if="reportLabel" class="flex justify-end px-4 pb-3.5">
      <a
        v-if="reportHref"
        :href="reportHref"
        class="text-xs font-medium text-foreground underline underline-offset-4 hover:text-primary"
        @click="emit('reportClick')"
      >
        {{ reportLabel }}
      </a>
      <button
        v-else
        type="button"
        class="cursor-pointer text-xs font-medium text-foreground underline underline-offset-4 hover:text-primary"
        @click="emit('reportClick')"
      >
        {{ reportLabel }}
      </button>
    </div>
  </section>
</template>
