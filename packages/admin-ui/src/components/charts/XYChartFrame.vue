<script setup lang="ts">
import { computed } from 'vue'
import { useAdminLocale } from '@/composables/useAdminLocale'
import { escapeHtml } from '@/lib/escapeHtml'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import VisAxis from '@unovis/vue/components/axis'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { ChartDatum, XYChartProps } from './xyChart'

const props = withDefaults(defineProps<XYChartProps & { fallbackTitle: string }>(), {
  loading: false,
  valuePrefix: '',
  height: 220,
})
const resolvedLocale = useAdminLocale(() => props.locale)
const formatter = computed(() => new Intl.NumberFormat(resolvedLocale.value))
const x = (_d: ChartDatum, i: number) => i
const y = (d: ChartDatum) => d.value

function formatVal(v: number): string {
  return `${props.valuePrefix}${formatter.value.format(v)}`
}

function tickFormatX(i: number): string {
  return props.data[Math.round(i)]?.label ?? ''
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
        <div role="img" :aria-label="title || fallbackTitle">
          <VisXYContainer :key="resolvedLocale" :data="data" :height="height">
            <slot :x="x" :y="y" />
            <VisAxis
              type="x"
              :tick-format="tickFormatX"
              :grid-line="false"
              :num-ticks="data.length"
            />
            <VisAxis type="y" :tick-format="formatVal" :domain-line="false" />
            <slot name="tooltip" :template="tooltipTemplate" />
          </VisXYContainer>
        </div>

        <table class="sr-only">
          <caption>
            {{
              title || fallbackTitle + ' data'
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
