<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import VisArea from '@unovis/vue/components/area'
import VisLine from '@unovis/vue/components/line'
import { CurveType } from '@unovis/ts/types/curve'
import { formatNumber } from '@/lib/formatters'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    locale?: string
    data: number[]
    label?: string
    color?: string
    height?: number
    showArea?: boolean
    class?: string
  }>(),
  {
    label: 'Trend sparkline',
    color: 'var(--vis-color0)',
    height: 36,
    showArea: true,
  },
)

const resolvedLocale = useAdminLocale(() => props.locale)

const x = (_d: number, i: number) => i
const y = (d: number) => d
</script>

<template>
  <div :class="cn('w-full', props.class)">
    <div v-if="data.length > 0" role="img" :aria-label="label">
      <VisXYContainer
        :data="data"
        :height="height"
        :padding="{ top: 2, right: 2, bottom: 2, left: 2 }"
      >
        <VisArea
          v-if="showArea"
          :x="x"
          :y="y"
          :curve-type="CurveType.MonotoneX"
          :color="color"
          :opacity="0.14"
        />
        <VisLine
          :x="x"
          :y="y"
          :curve-type="CurveType.MonotoneX"
          :color="color"
          :line-width="1.75"
        />
      </VisXYContainer>
    </div>
    <span class="sr-only">
      {{ label }}: {{ data.map((value) => formatNumber(value, resolvedLocale)).join(', ') }}
    </span>
  </div>
</template>
