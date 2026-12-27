<script setup lang="ts">
import VisGroupedBar from '@unovis/vue/components/grouped-bar'
import VisTooltip from '@unovis/vue/components/tooltip'
import { GroupedBar } from '@unovis/ts/components/grouped-bar'

import XYChartFrame from './XYChartFrame.vue'
import type { XYChartProps } from './xyChart'

const props = defineProps<XYChartProps>()
</script>
<template>
  <XYChartFrame v-bind="props" fallback-title="Bar chart">
    <template #default="{ x, y }">
      <VisGroupedBar
        :x="x"
        :y="y"
        color="var(--vis-color0)"
        :rounded-corners="4"
        :bar-padding="0.2"
        :gradient="gradient"
      />
    </template>
    <template #tooltip="{ template }">
      <VisTooltip :triggers="{ [GroupedBar.selectors.bar]: template }" />
    </template>
  </XYChartFrame>
</template>
