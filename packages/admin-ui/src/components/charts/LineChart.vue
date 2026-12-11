<script setup lang="ts">
import { computed, ref } from 'vue'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/formatters'

export interface ChartDatum {
  label: string
  value: number
}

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
const padX = 36
const padY = 18

const maxVal = computed(() => Math.max(...props.data.map((d) => d.value), 1))

const points = computed(() => {
  if (props.data.length === 0) return []
  const innerW = width - padX * 2
  const innerH = chartHeight - padY * 2
  return props.data.map((d, i) => {
    const x =
      props.data.length === 1
        ? padX + innerW / 2
        : padX + (i / (props.data.length - 1)) * innerW
    const y = padY + innerH - (d.value / maxVal.value) * innerH
    return { ...d, x, y }
  })
})

const polylinePoints = computed(() => points.value.map((p) => `${p.x},${p.y}`).join(' '))

const areaPath = computed(() => {
  if (points.value.length === 0) return ''
  const first = points.value[0]!
  const last = points.value[points.value.length - 1]!
  const line = points.value.map((p) => `L ${p.x} ${p.y}`).join(' ')
  return `M ${first.x} ${chartHeight - padY} ${line} L ${last.x} ${chartHeight - padY} Z`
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

      <div v-else class="relative">
        <svg
          :viewBox="`0 0 ${width} ${chartHeight + 24}`"
          class="w-full overflow-visible"
          role="img"
          :aria-label="title || 'Line chart'"
        >
          <line
            v-for="tick in 4"
            :key="tick"
            :x1="padX"
            :x2="width - padX"
            :y1="padY + ((chartHeight - padY * 2) / 3) * (tick - 1)"
            :y2="padY + ((chartHeight - padY * 2) / 3) * (tick - 1)"
            stroke="var(--admin-border)"
            stroke-dasharray="3 3"
          />

          <path :d="areaPath" fill="var(--admin-primary)" opacity="0.12" />

          <polyline
            fill="none"
            stroke="var(--admin-primary)"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            :points="polylinePoints"
          />

          <g v-for="(pt, idx) in points" :key="pt.label">
            <circle
              :cx="pt.x"
              :cy="pt.y"
              :r="hoveredIndex === idx ? 5 : 3.5"
              fill="var(--admin-surface)"
              stroke="var(--admin-primary)"
              stroke-width="2"
              class="cursor-pointer transition-all"
              @mouseenter="hoveredIndex = idx"
              @mouseleave="hoveredIndex = null"
            />
            <text
              :x="pt.x"
              :y="chartHeight + 12"
              text-anchor="middle"
              fill="var(--admin-muted-foreground)"
              font-size="10"
            >
              {{ pt.label }}
            </text>
          </g>
        </svg>

        <div
          v-if="hoveredIndex !== null && points[hoveredIndex]"
          class="mt-2 flex items-center justify-between rounded-md bg-muted px-3 py-1.5 text-xs"
        >
          <span class="font-medium text-foreground">{{ points[hoveredIndex]!.label }}</span>
          <span class="tabular-nums font-semibold text-primary">
            {{ formatVal(points[hoveredIndex]!.value) }}
          </span>
        </div>

        <table class="sr-only">
          <caption>{{ title || 'Line chart data' }}</caption>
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
