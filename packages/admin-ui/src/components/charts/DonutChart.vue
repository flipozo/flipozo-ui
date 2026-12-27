<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { escapeHtml } from '@/lib/escapeHtml'
import { computed } from 'vue'
import VisSingleContainer from '@unovis/vue/containers/single-container'
import VisDonut from '@unovis/vue/components/donut'
import VisTooltip from '@unovis/vue/components/tooltip'
import { Donut } from '@unovis/ts/components/donut'
import type { Gradient } from '@unovis/ts/types/gradient'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber, formatPercent } from '@/lib/formatters'
import type { ChartDatum } from './xyChart'

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    data: ChartDatum[]
    loading?: boolean
    locale?: string
    gradient?: Gradient | boolean
  }>(),
  {
    loading: false,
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

const total = computed(() => props.data.reduce((acc, item) => acc + item.value, 0))

const segments = computed(() => {
  if (total.value <= 0) return []
  return props.data.map((item, idx) => ({
    ...item,
    color: palette[idx % palette.length]!,
    percent: Math.round((item.value / total.value) * 100),
  }))
})

const value = (d: ChartDatum) => d.value
const color = (_d: ChartDatum, i: number) => palette[i % palette.length]!

const tooltipTriggers = {
  [Donut.selectors.segment]: (d: { data: ChartDatum }) => {
    const pct = total.value > 0 ? Math.round((d.data.value / total.value) * 100) : 0
    return `<div style="font-size:12px;line-height:1.4"><strong>${escapeHtml(d.data.label)}</strong>: ${escapeHtml(formatNumber(d.data.value, resolvedLocale.value))} (${escapeHtml(formatPercent(pct, resolvedLocale.value, 0))})</div>`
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
      <Skeleton v-if="loading" class="h-44 w-full" />

      <div
        v-else-if="data.length === 0 || total <= 0"
        class="flex h-44 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground"
      >
        No chart data available.
      </div>

      <div v-else class="flex flex-col items-center gap-5 sm:flex-row">
        <div class="relative size-40 shrink-0" role="img" :aria-label="title || 'Donut chart'">
          <VisSingleContainer :key="resolvedLocale" :data="data" :height="160">
            <VisDonut
              :value="value"
              :color="color"
              :gradient="gradient"
              :arc-width="20"
              :pad-angle="0.02"
              :central-label="formatNumber(total, resolvedLocale)"
              central-sub-label="Total"
            />
            <VisTooltip :triggers="tooltipTriggers" />
          </VisSingleContainer>
        </div>

        <ul class="w-full space-y-2 text-sm">
          <li
            v-for="(seg, idx) in segments"
            :key="`${seg.label}-${idx}`"
            class="flex items-center justify-between gap-2"
          >
            <span class="flex items-center gap-2 text-foreground">
              <span
                class="size-2.5 shrink-0 rounded-full"
                :style="{ backgroundColor: seg.color }"
              />
              {{ seg.label }}
            </span>
            <span class="tabular-nums text-xs text-muted-foreground">
              {{ formatNumber(seg.value, resolvedLocale) }} ({{
                formatPercent(seg.percent, resolvedLocale, 0)
              }})
            </span>
          </li>
        </ul>

        <table class="sr-only">
          <caption>
            {{
              title || 'Donut chart data'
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
