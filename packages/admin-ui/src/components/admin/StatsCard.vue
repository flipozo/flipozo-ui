<script setup lang="ts">
import type { Component } from 'vue'
import { TrendingDown, TrendingUp } from 'lucide-vue-next'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

export interface StatsCardProps {
  title: string
  value: string | number
  change?: string
  trend?: 'up' | 'down' | 'neutral'
  description?: string
  icon?: Component
  loading?: boolean
  class?: string
}

const props = withDefaults(defineProps<StatsCardProps>(), {
  trend: 'neutral',
  loading: false,
})
</script>

<template>
  <Card :class="cn('p-5', props.class)">
    <div v-if="loading" class="space-y-3">
      <Skeleton class="h-4 w-24" />
      <Skeleton class="h-8 w-32" />
      <Skeleton class="h-3 w-20" />
    </div>
    <div v-else class="flex items-start justify-between gap-3">
      <div class="min-w-0 space-y-1">
        <p class="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {{ title }}
        </p>
        <p class="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
          {{ value }}
        </p>
        <div v-if="change || description" class="flex items-center gap-1.5 text-xs">
          <span
            v-if="change"
            :class="
              cn(
                'inline-flex items-center gap-0.5 font-medium',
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

      <div
        v-if="icon"
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"
      >
        <component :is="icon" class="h-5 w-5" aria-hidden="true" />
      </div>
    </div>
  </Card>
</template>
