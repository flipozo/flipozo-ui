<script setup lang="ts">
import { computed, ref } from 'vue'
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
    valuePrefix?: string
    height?: number
  }>(),
  {
    loading: false,
    locale: 'en-US',
    valuePrefix: '',
    height: 220,
  },
)

const hoveredIndex = ref<number | null>(null)

const width = 560
const chartHeight = 180
const padX = 28
const padY = 16

const maxVal = computed(() => Math.max(...props.data.map((d) => d.value), 1))

const bars = computed(() => {
  if (props.data.length === 0) return []
  const innerW = width - padX * 2
  const innerH = chartHeight - padY * 2
  const step = innerW / props.data.length
  const barW = Math.min(36, step * 0.62)

  return props.data.map((d, i) => {
    const h = (d.value / maxVal.value) * innerH
    const x = padX + i * step + (step - barW) / 2
    const y = padY + innerH - h
    return { ...d, x, y, w: barW, h }
  })
})

function formatVal(v: number): string {
  return `${props.valuePrefix}${formatNumber(v, props.locale)}`
}
</script>

<template>
  <Card>
    <CardHeader v-if="title || description">
      <CardTitle v-if="title">{{ title }}</CardTitle>
      <CardDescription v-if="description">{{ description }}</CardDescription>
    </CardHeader>
    <CardContent>
      <Skeleton v-if="loading" class="w-full" :style="{ height: `${height}px` }" />

      <div
        v-else-if="data.length === 0"
        class="flex items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground"
        :style="{ height: `${height}px` }"
      >
        No chart data available.
      </div>

      <div v-else>
        <svg
          :viewBox="`0 0 ${width} ${chartHeight + 24}`"
          class="w-full overflow-visible"
          role="img"
          :aria-label="title || 'Bar chart'"
        >
          <line
            :x1="padX"
            :x2="width - padX"
            :y1="chartHeight - padY"
            :y2="chartHeight - padY"
            stroke="var(--admin-border)"
          />
          <g v-for="(bar, idx) in bars" :key="bar.label">
            <rect
              :x="bar.x"
              :y="bar.y"
              :width="bar.w"
              :height="Math.max(bar.h, 2)"
              rx="4"
              :fill="hoveredIndex === idx ? 'var(--admin-chart-2)' : 'var(--admin-primary)'"
              class="cursor-pointer transition-colors"
              @mouseenter="hoveredIndex = idx"
              @mouseleave="hoveredIndex = null"
            />
            <text
              :x="bar.x + bar.w / 2"
              :y="chartHeight + 12"
              text-anchor="middle"
              fill="var(--admin-muted-foreground)"
              font-size="10"
            >
              {{ bar.label }}
            </text>
          </g>
        </svg>

        <div
          v-if="hoveredIndex !== null && bars[hoveredIndex]"
          class="mt-2 flex items-center justify-between rounded-md bg-muted px-3 py-1.5 text-xs"
        >
          <span class="font-medium text-foreground">{{ bars[hoveredIndex]!.label }}</span>
          <span class="tabular-nums font-semibold text-primary">
            {{ formatVal(bars[hoveredIndex]!.value) }}
          </span>
        </div>

        <table class="sr-only">
          <caption>{{ title || 'Bar chart data' }}</caption>
          <thead>
            <tr>
              <th>Label</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in data" :key="item.label">
              <td>{{ item.label }}</td>
              <td>{{ formatVal(item.value) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
