<script setup lang="ts">
import { escapeHtml } from '@/lib/escapeHtml'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import VisArea from '@unovis/vue/components/area'
import VisAxis from '@unovis/vue/components/axis'
import VisCrosshair from '@unovis/vue/components/crosshair'
import VisLine from '@unovis/vue/components/line'
import VisTooltip from '@unovis/vue/components/tooltip'
import { CurveType } from '@unovis/ts/types/curve'
import type { Gradient } from '@unovis/ts/types/gradient'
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
    gradient?: Gradient | boolean
  }>(),
  {
    loading: false,
    locale: 'en-US',
    valuePrefix: '',
    height: 220,
  },
)

const x = (_d: ChartDatum, i: number) => i
const y = (d: ChartDatum) => d.value

function formatVal(v: number): string {
  return `${props.valuePrefix}${formatNumber(v, props.locale)}`
}

function tickFormatX(i: number): string {
  return props.data[Math.round(i)]?.label ?? ''
}

function tickFormatY(v: number): string {
  return formatVal(v)
}

function tooltipTemplate(d: ChartDatum): string {
  return `<div style="font-size:12px;line-height:1.4"><strong>${escapeHtml(d.label)}</strong>: ${escapeHtml(formatVal(d.value))}</div>`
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
        <div role="img" :aria-label="title || 'Line chart'">
          <VisXYContainer :data="data" :height="height">
            <VisArea
              :x="x"
              :y="y"
              :curve-type="CurveType.MonotoneX"
              color="var(--vis-color0)"
              :opacity="gradient ? 1 : 0.12"
              :gradient="gradient"
            />
            <VisLine
              :x="x"
              :y="y"
              :curve-type="CurveType.MonotoneX"
              color="var(--vis-color0)"
              :line-width="2"
            />
            <VisAxis
              type="x"
              :tick-format="tickFormatX"
              :grid-line="false"
              :num-ticks="data.length"
            />
            <VisAxis type="y" :tick-format="tickFormatY" :domain-line="false" />
            <VisCrosshair :template="tooltipTemplate" color="var(--vis-color0)" />
            <VisTooltip />
          </VisXYContainer>
        </div>

        <table class="sr-only">
          <caption>
            {{
              title || 'Line chart data'
            }}
          </caption>
          <thead>
            <tr>
              <th>Label</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(d, idx) in data" :key="`${d.label}-${idx}`">
              <td>{{ d.label }}</td>
              <td>{{ formatVal(d.value) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
