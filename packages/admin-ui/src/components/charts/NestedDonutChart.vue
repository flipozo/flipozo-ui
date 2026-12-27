<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { escapeHtml } from '@/lib/escapeHtml'
import { computed } from 'vue'
import VisSingleContainer from '@unovis/vue/containers/single-container'
import VisNestedDonut from '@unovis/vue/components/nested-donut'
import VisTooltip from '@unovis/vue/components/tooltip'
import { NestedDonut } from '@unovis/ts/components/nested-donut'
import type { NestedDonutSegment } from '@unovis/ts/components/nested-donut/types'
import type { Gradient } from '@unovis/ts/types/gradient'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/formatters'

export interface NestedDonutDatum {
  group: string
  subgroup?: string
  value: number
  color?: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    data: NestedDonutDatum[]
    loading?: boolean
    locale?: string
    height?: number
    centralLabel?: string
    centralSubLabel?: string
    gradient?: Gradient | boolean
    cornerRadius?: number
    layerPadding?: number
  }>(),
  {
    loading: false,
    height: 220,
    gradient: true,
    cornerRadius: 2,
    layerPadding: 2,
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

const groupColorMap = computed(() => {
  const map = new Map<string, string>()
  for (const item of props.data) {
    if (!map.has(item.group)) {
      map.set(item.group, item.color ?? palette[map.size % palette.length]!)
    }
  }
  return map
})

const layers = [(d: NestedDonutDatum) => d.group, (d: NestedDonutDatum) => d.subgroup ?? d.group]

const value = (d: NestedDonutDatum) => d.value

function segmentColor(seg: NestedDonutSegment<NestedDonutDatum>): string {
  const rootKey = seg.data.root || seg.data.key
  return groupColorMap.value.get(rootKey) ?? palette[0]!
}

const tooltipTriggers = {
  [NestedDonut.selectors.segment]: (seg: NestedDonutSegment<NestedDonutDatum>) =>
    `<div style="font-size:12px;line-height:1.4"><strong>${escapeHtml(seg.data.key ?? '')}</strong>: ${escapeHtml(formatNumber(seg.value ?? 0, resolvedLocale.value))}</div>`,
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
        v-else-if="data.length === 0 || total <= 0"
        class="flex items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground"
        :style="{ height: `${height}px` }"
      >
        No chart data available.
      </div>

      <div v-else class="relative">
        <div role="img" :aria-label="title || 'Nested donut chart'">
          <VisSingleContainer :key="resolvedLocale" :data="data" :height="height">
            <VisNestedDonut
              :value="value"
              :layers="layers"
              :segment-color="segmentColor"
              :gradient="gradient"
              :corner-radius="cornerRadius"
              :layer-padding="layerPadding"
              :central-label="centralLabel ?? formatNumber(total, resolvedLocale)"
              :central-sub-label="centralSubLabel"
            />
            <VisTooltip :triggers="tooltipTriggers" />
          </VisSingleContainer>
        </div>

        <table class="sr-only">
          <caption>
            {{
              title || 'Nested donut chart data'
            }}
          </caption>
          <thead>
            <tr>
              <th>Group</th>
              <th>Subgroup</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(d, idx) in data" :key="`${d.group}-${d.subgroup ?? idx}`">
              <td>{{ d.group }}</td>
              <td>{{ d.subgroup ?? '-' }}</td>
              <td>{{ formatNumber(d.value, resolvedLocale) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
