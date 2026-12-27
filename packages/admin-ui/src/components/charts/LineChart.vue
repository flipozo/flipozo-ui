<script setup lang="ts">
import VisArea from '@unovis/vue/components/area'
import VisCrosshair from '@unovis/vue/components/crosshair'
import VisLine from '@unovis/vue/components/line'
import VisTooltip from '@unovis/vue/components/tooltip'
import { CurveType } from '@unovis/ts/types/curve'

import XYChartFrame from './XYChartFrame.vue'
import type { XYChartProps } from './xyChart'
export type { ChartDatum } from './xyChart'
const props = defineProps<XYChartProps>()
</script>
<template>
  <XYChartFrame v-bind="props" fallback-title="Line chart">
    <template #default="{ x, y }">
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
    </template>
    <template #tooltip="{ template }">
      <VisCrosshair :template="template" color="var(--vis-color0)" /><VisTooltip />
    </template>
  </XYChartFrame>
</template>
