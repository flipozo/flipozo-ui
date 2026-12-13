<script setup lang="ts">
import type { Component } from 'vue'
import { TrendingDown, TrendingUp } from '@lucide/vue'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

export type StatsCardTone = 'blue' | 'amber' | 'rose' | 'violet' | 'emerald' | 'neutral'

const TONE_CLASSES: Record<StatsCardTone, string> = {
  blue: 'bg-[#eef2ff] text-[#1e3a8a]',
  amber: 'bg-[#f8efe6] text-[#7c4a1d]',
  rose: 'bg-[#fbeaf2] text-[#831843]',
  violet: 'bg-[#efeafd] text-[#3b2f80]',
  emerald: 'bg-[#ecfdf3] text-[#065f46]',
  neutral: 'bg-accent text-accent-foreground',
}

export interface StatsCardProps {
  title: string
  value: string | number
  change?: string
  trend?: 'up' | 'down' | 'neutral'
  description?: string
  icon?: Component
  tone?: StatsCardTone
  iconClass?: string
  loading?: boolean
  class?: string
}

const props = withDefaults(defineProps<StatsCardProps>(), {
  trend: 'neutral',
  tone: 'blue',
  loading: false,
})
</script>

<template>
  <Card :class="cn('p-4', props.class)">
    <div v-if="loading" class="space-y-3">
      <Skeleton class="h-10 w-10 rounded-lg" />
      <Skeleton class="h-4 w-24" />
      <Skeleton class="h-7 w-28" />
      <Skeleton class="h-3 w-20" />
    </div>
    <div v-else class="flex min-w-0 flex-col">
      <div
        v-if="icon"
        :class="
          cn(
            'mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
            TONE_CLASSES[tone],
            iconClass,
          )
        "
      >
        <component :is="icon" class="h-5 w-5" aria-hidden="true" />
      </div>

      <p class="truncate text-[13px] font-normal text-muted-foreground">
        {{ title }}
      </p>

      <p class="mt-1 text-[22px] font-semibold leading-tight tabular-nums text-title">
        {{ value }}
      </p>

      <div
        v-if="change || description"
        class="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs"
      >
        <span
          v-if="change"
          :class="
            cn(
              'inline-flex items-center gap-0.5 whitespace-nowrap font-medium',
              trend === 'up' && 'text-success',
              trend === 'down' && 'text-destructive',
              trend === 'neutral' && 'text-muted-foreground',
            )
          "
        >
          <TrendingUp v-if="trend === 'up'" class="h-3.5 w-3.5" aria-hidden="true" />
          <TrendingDown v-else-if="trend === 'down'" class="h-3.5 w-3.5" aria-hidden="true" />
          {{ change }}
        </span>
        <span v-if="description" class="text-muted-foreground">{{ description }}</span>
      </div>
    </div>
  </Card>
</template>
