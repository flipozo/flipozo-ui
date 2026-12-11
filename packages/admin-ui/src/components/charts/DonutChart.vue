<script setup lang="ts">
import { computed } from 'vue'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/formatters'
import type { ChartDatum } from './LineChart.vue'

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    data: ChartDatum[]
    loading?: boolean
    locale?: string
  }>(),
  {
    loading: false,
    locale: 'en-US',
  },
)

const palette = [
  'var(--admin-primary)',
  'var(--admin-chart-2)',
  'var(--admin-chart-3)',
  'var(--admin-chart-4)',
  'var(--admin-chart-5)',
]

const total = computed(() => props.data.reduce((acc, item) => acc + item.value, 0))

const radius = 56
const circumference = 2 * Math.PI * radius

const segments = computed(() => {
  if (total.value <= 0) return []
  let offset = 0
  return props.data.map((item, idx) => {
    const ratio = item.value / total.value
    const length = ratio * circumference
    const seg = {
      ...item,
      color: palette[idx % palette.length]!,
      dashArray: `${length} ${circumference - length}`,
      dashOffset: -offset,
      percent: Math.round(ratio * 100),
    }
    offset += length
    return seg
  })
})
</script>

<template>
  <Card>
    <CardHeader v-if="title || description">
      <CardTitle v-if="title">{{ title }}</CardTitle>
      <CardDescription v-if="description">{{ description }}</CardDescription>
    </CardHeader>
    <CardContent>
      <Skeleton v-if="loading" class="h-44 w-full" />

      <div
        v-else-if="data.length === 0 || total <= 0"
        class="flex h-44 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground"
      >
        No chart data available.
      </div>

      <div v-else class="flex flex-col items-center gap-5 sm:flex-row">
        <div class="relative flex h-40 w-40 shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 140 140"
            class="h-40 w-40 -rotate-90"
            role="img"
            :aria-label="title || 'Donut chart'"
          >
            <circle
              v-for="seg in segments"
              :key="seg.label"
              cx="70"
              cy="70"
              :r="radius"
              fill="transparent"
              :stroke="seg.color"
              stroke-width="18"
              :stroke-dasharray="seg.dashArray"
              :stroke-dashoffset="seg.dashOffset"
            />
          </svg>
          <div class="absolute text-center">
            <p class="text-lg font-semibold tabular-nums text-foreground">
              {{ formatNumber(total, locale) }}
            </p>
            <p class="text-[11px] text-muted-foreground">Total</p>
          </div>
        </div>

        <ul class="w-full space-y-2 text-sm">
          <li
            v-for="seg in segments"
            :key="seg.label"
            class="flex items-center justify-between gap-2"
          >
            <span class="flex items-center gap-2 text-foreground">
              <span
                class="h-2.5 w-2.5 shrink-0 rounded-full"
                :style="{ backgroundColor: seg.color }"
              />
              {{ seg.label }}
            </span>
            <span class="tabular-nums text-xs text-muted-foreground">
              {{ formatNumber(seg.value, locale) }} ({{ seg.percent }}%)
            </span>
          </li>
        </ul>

        <table class="sr-only">
          <caption>{{ title || 'Donut chart data' }}</caption>
          <thead>
            <tr>
              <th>Category</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in data" :key="item.label">
              <td>{{ item.label }}</td>
              <td>{{ formatNumber(item.value, locale) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
