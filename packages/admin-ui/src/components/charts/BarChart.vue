<script setup lang="ts">
import { escapeHtml } from '@/lib/escapeHtml'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import VisAxis from '@unovis/vue/components/axis'
import VisGroupedBar from '@unovis/vue/components/grouped-bar'
import VisTooltip from '@unovis/vue/components/tooltip'
import { GroupedBar } from '@unovis/ts/components/grouped-bar'
import type { Gradient } from '@unovis/ts/types/gradient'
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

const tooltipTriggers = {
  [GroupedBar.selectors.bar]: (d: ChartDatum) =>
    `<div style="font-size:12px;line-height:1.4"><strong>${escapeHtml(d.label)}</strong>: ${escapeHtml(formatVal(d.value))}</div>`,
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
        <div role="img" :aria-label="title || 'Bar chart'">
          <VisXYContainer :data="data" :height="height">
            <VisGroupedBar
              :x="x"
              :y="y"
              color="var(--vis-color0)"
              :rounded-corners="4"
              :bar-padding="0.2"
              :gradient="gradient"
            />
            <VisAxis
              type="x"
              :tick-format="tickFormatX"
              :grid-line="false"
              :num-ticks="data.length"
            />
            <VisAxis type="y" :tick-format="tickFormatY" :domain-line="false" />
            <VisTooltip :triggers="tooltipTriggers" />
          </VisXYContainer>
        </div>

        <table class="sr-only">
          <caption>
            {{
              title || 'Bar chart data'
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
