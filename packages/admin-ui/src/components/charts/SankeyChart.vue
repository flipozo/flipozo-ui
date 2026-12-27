<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { escapeHtml } from '@/lib/escapeHtml'
import VisSingleContainer from '@unovis/vue/containers/single-container'
import VisSankey from '@unovis/vue/components/sankey'
import VisTooltip from '@unovis/vue/components/tooltip'
import { Sankey } from '@unovis/ts/components/sankey'
import type { SankeyLink, SankeyNode } from '@unovis/ts/components/sankey/types'
import type { Gradient } from '@unovis/ts/types/gradient'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/formatters'

export interface SankeyNodeDatum {
  id: string
  label?: string
  color?: string
}

export interface SankeyLinkDatum {
  source: string
  target: string
  value: number
  color?: string
}

export interface SankeyData {
  nodes: SankeyNodeDatum[]
  links: SankeyLinkDatum[]
}

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    data: SankeyData
    loading?: boolean
    locale?: string
    height?: number
    nodeGradient?: Gradient | boolean
    linkGradient?: Gradient | boolean
    nodePadding?: number
  }>(),
  {
    loading: false,
    height: 240,
    nodeGradient: true,
    linkGradient: true,
    nodePadding: 10,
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

const nodeColor = (n: SankeyNode<SankeyNodeDatum, SankeyLinkDatum>) =>
  n.color ?? palette[(n.index ?? 0) % palette.length]!

const label = (n: SankeyNode<SankeyNodeDatum, SankeyLinkDatum>) => n.label ?? n.id
const linkValue = (l: SankeyLinkDatum) => l.value

const tooltipTriggers = {
  [Sankey.selectors.node]: (n: SankeyNode<SankeyNodeDatum, SankeyLinkDatum>) =>
    `<div style="font-size:12px;line-height:1.4"><strong>${escapeHtml(n.label ?? n.id)}</strong>: ${escapeHtml(formatNumber(n.value ?? 0, resolvedLocale.value))}</div>`,
  [Sankey.selectors.link]: (l: SankeyLink<SankeyNodeDatum, SankeyLinkDatum>) =>
    `<div style="font-size:12px;line-height:1.4"><strong>${escapeHtml(l.source.label ?? l.source.id)} → ${escapeHtml(l.target.label ?? l.target.id)}</strong>: ${escapeHtml(formatNumber(l.value, resolvedLocale.value))}</div>`,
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
        v-else-if="data.nodes.length === 0 || data.links.length === 0"
        class="flex items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground"
        :style="{ height: `${height}px` }"
      >
        No sankey data available.
      </div>

      <div v-else class="relative">
        <div role="img" :aria-label="title || 'Sankey diagram'">
          <VisSingleContainer :key="resolvedLocale" :data="data" :height="height">
            <VisSankey
              :node-color="nodeColor"
              :node-gradient="nodeGradient"
              :link-gradient="linkGradient"
              :link-value="linkValue"
              :label="label"
              :node-padding="nodePadding"
            />
            <VisTooltip :triggers="tooltipTriggers" />
          </VisSingleContainer>
        </div>

        <table class="sr-only">
          <caption>
            {{
              title || 'Sankey diagram data'
            }}
          </caption>
          <thead>
            <tr>
              <th>Source</th>
              <th>Target</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(l, idx) in data.links" :key="`${l.source}-${l.target}-${idx}`">
              <td>{{ l.source }}</td>
              <td>{{ l.target }}</td>
              <td>{{ formatNumber(l.value, resolvedLocale) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
