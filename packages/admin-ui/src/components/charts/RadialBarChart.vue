<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { escapeHtml } from '@/lib/escapeHtml'
import { computed } from 'vue'
import VisSingleContainer from '@unovis/vue/containers/single-container'
import VisRadialBar from '@unovis/vue/components/radial-bar'
import VisTooltip from '@unovis/vue/components/tooltip'
import { RadialBar } from '@unovis/ts/components/radial-bar'
import type { Gradient } from '@unovis/ts/types/gradient'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber, formatPercent } from '@/lib/formatters'

export interface RadialBarDatum {
  label: string
  value: number
  maxValue?: number
  color?: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    data: RadialBarDatum[]
    loading?: boolean
    locale?: string
    height?: number
    centralLabel?: string
    centralSubLabel?: string
    trackWidth?: number
    cornerRadius?: number
    gradient?: Gradient | boolean
  }>(),
  {
    loading: false,
    height: 220,
    trackWidth: 12,
    cornerRadius: 6,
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

const value = (d: RadialBarDatum) => d.value
const maxValue = (d: RadialBarDatum) => d.maxValue ?? 100
const color = (d: RadialBarDatum, i: number) => d.color ?? palette[i % palette.length]!

const avgPercent = computed(() => {
  if (props.data.length === 0) return formatPercent(0, resolvedLocale.value, 0)
  const sum = props.data.reduce((acc, d) => acc + (d.value / (d.maxValue ?? 100)) * 100, 0)
  return formatPercent(sum / props.data.length, resolvedLocale.value, 0)
})

const tooltipTriggers = {
  [RadialBar.selectors.bar]: (d: { datum: RadialBarDatum }) =>
    `<div style="font-size:12px;line-height:1.4"><strong>${escapeHtml(d.datum.label)}</strong>: ${escapeHtml(formatNumber(d.datum.value, resolvedLocale.value))} / ${escapeHtml(formatNumber(d.datum.maxValue ?? 100, resolvedLocale.value))}</div>`,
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
        <div role="img" :aria-label="title || 'Radial bar chart'">
          <VisSingleContainer :key="resolvedLocale" :data="data" :height="height">
            <VisRadialBar
              :value="value"
              :max-value="maxValue"
              :color="color"
              :gradient="gradient"
              :track-width="trackWidth"
              :corner-radius="cornerRadius"
              :central-label="centralLabel ?? avgPercent"
              :central-sub-label="centralSubLabel"
              :show-background="true"
            />
            <VisTooltip :triggers="tooltipTriggers" />
          </VisSingleContainer>
        </div>

        <table class="sr-only">
          <caption>
            {{
              title || 'Radial bar chart data'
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
              <td>{{ formatNumber(d.value, resolvedLocale) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
