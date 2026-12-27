<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { computed } from 'vue'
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
    valuePrefix?: string
  }>(),
  {
    loading: false,
    valuePrefix: '',
  },
)

const resolvedLocale = useAdminLocale(() => props.locale)

const maxValue = computed(() => Math.max(...props.data.map((d) => d.value), 0))

const stages = computed(() => {
  const firstVal = props.data[0]?.value ?? 0
  return props.data.map((d, idx) => {
    const widthPct =
      maxValue.value > 0 ? Math.max(8, Math.round((d.value / maxValue.value) * 100)) : 0
    const conversionPct = firstVal > 0 ? Math.round((d.value / firstVal) * 100) : 0
    return {
      ...d,
      index: idx,
      widthPct,
      conversionPct,
      formattedValue: `${props.valuePrefix}${formatNumber(d.value, resolvedLocale.value)}`,
    }
  })
})
</script>

<template>
  <Card>
    <CardHeader v-if="title || description">
      <CardTitle v-if="title">{{ title }}</CardTitle>
      <CardDescription v-if="description">{{ description }}</CardDescription>
    </CardHeader>
    <CardContent>
      <Skeleton v-if="loading" class="h-48 w-full" />

      <div
        v-else-if="data.length === 0"
        class="flex h-48 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground"
      >
        No funnel data available.
      </div>

      <div v-else class="space-y-3">
        <div v-for="stage in stages" :key="`${stage.label}-${stage.index}`" class="space-y-1">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-medium text-foreground">{{ stage.label }}</span>
            <span class="text-muted-foreground tabular-nums">
              {{ stage.formattedValue }} ({{
                formatPercent(stage.conversionPct, resolvedLocale, 0)
              }})
            </span>
          </div>
          <div class="h-6 w-full overflow-hidden rounded-md bg-muted">
            <div
              class="h-full rounded-md bg-primary transition-[width] duration-200"
              :style="{
                width: `${stage.widthPct}%`,
                opacity: Math.max(0.45, 1 - stage.index * 0.12),
              }"
            />
          </div>
        </div>

        <table class="sr-only">
          <caption>
            {{
              title || 'Funnel chart data'
            }}
          </caption>
          <thead>
            <tr>
              <th>Stage</th>
              <th>Value</th>
              <th>Conversion</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="stage in stages" :key="`sr-${stage.label}-${stage.index}`">
              <td>{{ stage.label }}</td>
              <td>{{ stage.formattedValue }}</td>
              <td>{{ formatPercent(stage.conversionPct, resolvedLocale, 0) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
