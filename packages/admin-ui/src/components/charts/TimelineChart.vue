<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { escapeHtml } from '@/lib/escapeHtml'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import VisAxis from '@unovis/vue/components/axis'
import VisTimeline from '@unovis/vue/components/timeline'
import VisTooltip from '@unovis/vue/components/tooltip'
import { Timeline } from '@unovis/ts/components/timeline'
import type { Gradient } from '@unovis/ts/types/gradient'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export interface TimelineDatum {
  id?: string
  row: string
  start: number
  end: number
  color?: string
  label?: string
}

const props = withDefaults(
  defineProps<{
    locale?: string
    title?: string
    description?: string
    data: TimelineDatum[]
    loading?: boolean
    height?: number
    lineWidth?: number
    showLabels?: boolean
    gradient?: Gradient | boolean
    tickFormat?: (v: number) => string
  }>(),
  {
    loading: false,
    height: 220,
    lineWidth: 14,
    showLabels: true,
    gradient: true,
  },
)

const resolvedLocale = useAdminLocale(() => props.locale)

const palette = [
  'var(--vis-color0)',
  'var(--vis-color1)',
  'var(--vis-color2)',
  'var(--vis-color3)',
  'var(--vis-color4)',
]

const rowOrder = new Map<string, number>()

function getRowColor(row: string): string {
  if (!rowOrder.has(row)) {
    rowOrder.set(row, rowOrder.size)
  }
  return palette[(rowOrder.get(row) ?? 0) % palette.length]!
}

const x = (d: TimelineDatum) => d.start
const lineRow = (d: TimelineDatum) => d.row
const lineDuration = (d: TimelineDatum) => Math.max(0, d.end - d.start)
const color = (d: TimelineDatum) => d.color ?? getRowColor(d.row)

function formatX(v: number): string {
  if (props.tickFormat) return props.tickFormat(v)
  return new Date(v).toLocaleDateString(resolvedLocale.value, { month: 'short', day: 'numeric' })
}

const tooltipTriggers = {
  [Timeline.selectors.line]: (d: TimelineDatum) => {
    const label = d.label ? ` (${escapeHtml(d.label)})` : ''
    return `<div style="font-size:12px;line-height:1.4"><strong>${escapeHtml(d.row)}</strong>${label}<br/>${escapeHtml(formatX(d.start))} – ${escapeHtml(formatX(d.end))}</div>`
  },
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
        No timeline data available.
      </div>

      <div v-else class="relative">
        <div role="img" :aria-label="title || 'Timeline chart'">
          <VisXYContainer :key="resolvedLocale" :data="data" :height="height">
            <VisTimeline
              v-bind="{
                x,
                lineRow,
                lineDuration,
                color,
                gradient,
                lineWidth,
                showRowLabels: showLabels,
              }"
            />
            <VisAxis type="x" :tick-format="formatX" :grid-line="false" />
            <VisTooltip :triggers="tooltipTriggers" />
          </VisXYContainer>
        </div>

        <table class="sr-only">
          <caption>
            {{
              title || 'Timeline chart data'
            }}
          </caption>
          <thead>
            <tr>
              <th>Row</th>
              <th>Start</th>
              <th>End</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(d, idx) in data" :key="`${d.row}-${idx}`">
              <td>{{ d.row }}</td>
              <td>{{ formatX(d.start) }}</td>
              <td>{{ formatX(d.end) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
