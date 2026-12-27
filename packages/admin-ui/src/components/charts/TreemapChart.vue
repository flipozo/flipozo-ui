<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { escapeHtml } from '@/lib/escapeHtml'
import { computed } from 'vue'
import VisSingleContainer from '@unovis/vue/containers/single-container'
import VisTreemap from '@unovis/vue/components/treemap'
import VisTooltip from '@unovis/vue/components/tooltip'
import { Treemap } from '@unovis/ts/components/treemap'
import type { TreemapNode } from '@unovis/ts/components/treemap/types'
import type { Gradient } from '@unovis/ts/types/gradient'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/formatters'

export interface TreemapDatum {
  category: string
  label: string
  value: number
  color?: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    data: TreemapDatum[]
    loading?: boolean
    locale?: string
    height?: number
    tileGradient?: ((node: TreemapNode<TreemapDatum>) => Gradient | boolean) | Gradient | boolean
    tilePadding?: number
    tilePaddingTop?: number
    tileBorderRadius?: number
    labelInternalNodes?: boolean
  }>(),
  {
    loading: false,
    height: 240,
    tileGradient: true,
    tilePadding: 4,
    tilePaddingTop: 22,
    tileBorderRadius: 4,
    labelInternalNodes: true,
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

const categoryColors = computed(() => {
  const map = new Map<string, string>()
  for (const item of props.data) {
    if (!map.has(item.category)) {
      map.set(item.category, item.color ?? palette[map.size % palette.length]!)
    }
  }
  return map
})

const layers = [(d: TreemapDatum) => d.category, (d: TreemapDatum) => d.label]
const value = (d: TreemapDatum) => d.value

function getRootCategory(node: TreemapNode<TreemapDatum>): string {
  let curr: TreemapNode<TreemapDatum> | null = node
  while (curr && curr.depth > 1) {
    curr = curr.parent
  }
  return curr?.data.key ?? ''
}

function tileColor(node: TreemapNode<TreemapDatum>): string {
  return categoryColors.value.get(getRootCategory(node)) ?? palette[0]!
}

function tileLabel(node: TreemapNode<TreemapDatum>): string {
  return `${node.data.key}: ${formatNumber(node.value ?? 0, resolvedLocale.value)}`
}

const tooltipTriggers = {
  [Treemap.selectors.tile]: (node: TreemapNode<TreemapDatum>) =>
    `<div style="font-size:12px;line-height:1.4"><strong>${escapeHtml(node.data.key ?? '')}</strong>: ${escapeHtml(formatNumber(node.value ?? 0, resolvedLocale.value))}</div>`,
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
        No treemap data available.
      </div>

      <div v-else class="relative">
        <div role="img" :aria-label="title || 'Treemap chart'">
          <VisSingleContainer :key="resolvedLocale" :data="data" :height="height">
            <VisTreemap
              :value="value"
              :layers="layers"
              :tile-color="tileColor"
              :tile-gradient="tileGradient"
              :tile-label="tileLabel"
              :label-internal-nodes="labelInternalNodes"
              :tile-padding="tilePadding"
              :tile-padding-top="tilePaddingTop"
              :tile-border-radius="tileBorderRadius"
            />
            <VisTooltip :triggers="tooltipTriggers" />
          </VisSingleContainer>
        </div>

        <table class="sr-only">
          <caption>
            {{
              title || 'Treemap chart data'
            }}
          </caption>
          <thead>
            <tr>
              <th>Category</th>
              <th>Label</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(d, idx) in data" :key="`${d.category}-${d.label}-${idx}`">
              <td>{{ d.category }}</td>
              <td>{{ d.label }}</td>
              <td>{{ formatNumber(d.value, resolvedLocale) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
