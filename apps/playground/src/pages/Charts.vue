<script setup lang="ts">
import { ref } from 'vue'
import {
  BarChart,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DonutChart,
  FunnelChart,
  LineChart,
  NestedDonutChart,
  PageHeader,
  RadialBarChart,
  SankeyChart,
  SparklineChart,
  TimelineChart,
  TreemapChart,
  type ChartDatum,
  type NestedDonutDatum,
  type RadialBarDatum,
  type SankeyData,
  type TimelineDatum,
  type TreemapDatum,
} from '@flipozo/admin-ui'
import VisBulletLegend from '@unovis/vue/html-components/bullet-legend'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import VisArea from '@unovis/vue/components/area'
import VisAxis from '@unovis/vue/components/axis'
import VisCrosshair from '@unovis/vue/components/crosshair'
import VisGroupedBar from '@unovis/vue/components/grouped-bar'
import VisLine from '@unovis/vue/components/line'
import VisScatter from '@unovis/vue/components/scatter'
import VisStackedBar from '@unovis/vue/components/stacked-bar'
import VisTooltip from '@unovis/vue/components/tooltip'
import { CurveType } from '@unovis/ts/types/curve'
import { GradientUnits } from '@unovis/ts/types/gradient'
import { Orientation } from '@unovis/ts/types/position'
import { GroupedBar } from '@unovis/ts/components/grouped-bar'
import { Scatter } from '@unovis/ts/components/scatter'
import { StackedBar } from '@unovis/ts/components/stacked-bar'

const loading = ref(false)

const revenueSeries: ChartDatum[] = [
  { label: 'Jul', value: 24800 },
  { label: 'Aug', value: 29100 },
  { label: 'Sep', value: 27400 },
  { label: 'Oct', value: 33900 },
  { label: 'Nov', value: 38200 },
  { label: 'Dec', value: 42650 },
]

const signupsSeries: ChartDatum[] = [
  { label: 'Mon', value: 34 },
  { label: 'Tue', value: 48 },
  { label: 'Wed', value: 41 },
  { label: 'Thu', value: 62 },
  { label: 'Fri', value: 55 },
  { label: 'Sat', value: 28 },
  { label: 'Sun', value: 31 },
]

const planDistribution: ChartDatum[] = [
  { label: 'Enterprise', value: 42 },
  { label: 'Growth', value: 128 },
  { label: 'Starter', value: 215 },
]

const conversionFunnel: ChartDatum[] = [
  { label: 'Visitors', value: 12400 },
  { label: 'Signups', value: 3100 },
  { label: 'Activated', value: 1480 },
  { label: 'Paid', value: 420 },
]

const sparklineSeries = [24, 31, 28, 38, 35, 49, 44, 58]

interface MultiSeriesPoint {
  label: string
  revenue: number
  expenses: number
}

const financialSeries: MultiSeriesPoint[] = [
  { label: 'Jan', revenue: 18500, expenses: 11200 },
  { label: 'Feb', revenue: 21400, expenses: 12100 },
  { label: 'Mar', revenue: 24900, expenses: 13400 },
  { label: 'Apr', revenue: 23100, expenses: 12800 },
  { label: 'May', revenue: 28700, expenses: 14200 },
  { label: 'Jun', revenue: 32400, expenses: 15100 },
]

interface ChannelPoint {
  label: string
  organic: number
  direct: number
  referral: number
}

const channelTraffic: ChannelPoint[] = [
  { label: 'W1', organic: 420, direct: 280, referral: 140 },
  { label: 'W2', organic: 490, direct: 310, referral: 175 },
  { label: 'W3', organic: 530, direct: 340, referral: 190 },
  { label: 'W4', organic: 610, direct: 390, referral: 220 },
  { label: 'W5', organic: 680, direct: 420, referral: 260 },
]

interface QuarterSales {
  label: string
  desktop: number
  mobile: number
}

const quarterSales: QuarterSales[] = [
  { label: 'Q1', desktop: 142, mobile: 98 },
  { label: 'Q2', desktop: 168, mobile: 124 },
  { label: 'Q3', desktop: 154, mobile: 149 },
  { label: 'Q4', desktop: 196, mobile: 182 },
]

interface SupportPoint {
  label: string
  low: number
  medium: number
  high: number
}

const supportTickets: SupportPoint[] = [
  { label: 'Mon', low: 18, medium: 12, high: 5 },
  { label: 'Tue', low: 22, medium: 15, high: 8 },
  { label: 'Wed', low: 19, medium: 11, high: 4 },
  { label: 'Thu', low: 25, medium: 17, high: 6 },
  { label: 'Fri', low: 21, medium: 13, high: 3 },
]

interface ScatterPoint {
  duration: number
  orderValue: number
  segment: string
}

const sessionOrders: ScatterPoint[] = [
  { duration: 2.1, orderValue: 48, segment: 'Starter' },
  { duration: 3.4, orderValue: 82, segment: 'Starter' },
  { duration: 4.8, orderValue: 115, segment: 'Growth' },
  { duration: 5.2, orderValue: 140, segment: 'Growth' },
  { duration: 6.5, orderValue: 195, segment: 'Growth' },
  { duration: 7.4, orderValue: 240, segment: 'Enterprise' },
  { duration: 8.9, orderValue: 310, segment: 'Enterprise' },
  { duration: 9.6, orderValue: 285, segment: 'Enterprise' },
]

const idxX = (_d: unknown, i: number) => i

const multiLineCrosshairTemplate = (d: MultiSeriesPoint) =>
  `<div style="font-size:12px;line-height:1.5"><strong>${d.label}</strong><br/>Revenue: $${d.revenue.toLocaleString()}<br/>Expenses: $${d.expenses.toLocaleString()}</div>`

const areaCrosshairTemplate = (d: ChannelPoint) =>
  `<div style="font-size:12px;line-height:1.5"><strong>${d.label}</strong><br/>Organic: ${d.organic}<br/>Direct: ${d.direct}<br/>Referral: ${d.referral}</div>`

const groupedBarTriggers = {
  [GroupedBar.selectors.bar]: (d: QuarterSales) =>
    `<div style="font-size:12px;line-height:1.5"><strong>${d.label}</strong><br/>Desktop: ${d.desktop}<br/>Mobile: ${d.mobile}</div>`,
}

const stackedBarTriggers = {
  [StackedBar.selectors.bar]: (d: SupportPoint) =>
    `<div style="font-size:12px;line-height:1.5"><strong>${d.label}</strong><br/>Low: ${d.low} · Medium: ${d.medium} · High: ${d.high}</div>`,
}

const scatterTriggers = {
  [Scatter.selectors.point]: (d: ScatterPoint) =>
    `<div style="font-size:12px;line-height:1.5"><strong>${d.segment}</strong><br/>Duration: ${d.duration}m · Order: $${d.orderValue}</div>`,
}

const timelineData: TimelineDatum[] = [
  {
    row: 'Alerts',
    start: new Date('2026-10-18').getTime(),
    end: new Date('2026-10-24').getTime(),
    label: 'Triage',
  },
  {
    row: 'Alerts',
    start: new Date('2026-10-26').getTime(),
    end: new Date('2026-11-02').getTime(),
    label: 'Resolve',
  },
  {
    row: 'Cloud',
    start: new Date('2026-10-20').getTime(),
    end: new Date('2026-10-23').getTime(),
    label: 'Audit',
  },
  {
    row: 'Cloud',
    start: new Date('2026-10-25').getTime(),
    end: new Date('2026-10-30').getTime(),
    label: 'Patch',
  },
  {
    row: 'SaaS',
    start: new Date('2026-10-19').getTime(),
    end: new Date('2026-10-25').getTime(),
    label: 'Sync',
  },
  {
    row: 'Identity',
    start: new Date('2026-10-22').getTime(),
    end: new Date('2026-10-28').getTime(),
    label: 'SSO',
  },
]

const nestedDonutData: NestedDonutDatum[] = [
  { group: 'Cloud', subgroup: 'AWS', value: 28 },
  { group: 'Cloud', subgroup: 'GCP', value: 14 },
  { group: 'Cloud', subgroup: 'Azure', value: 11 },
  { group: 'Identity', subgroup: 'Okta', value: 34 },
  { group: 'Identity', subgroup: 'Entra ID', value: 21 },
  { group: 'SaaS', subgroup: 'GitHub', value: 17 },
  { group: 'SaaS', subgroup: 'Slack', value: 8 },
]

const radialBarData: RadialBarDatum[] = [
  { label: 'Uptime', value: 92, maxValue: 100 },
  { label: 'SLA Met', value: 78, maxValue: 100 },
  { label: 'Automated', value: 64, maxValue: 100 },
]

const treemapData: TreemapDatum[] = [
  { category: 'Identity', label: 'Okta', value: 34 },
  { category: 'Identity', label: 'Entra ID', value: 21 },
  { category: 'Identity', label: 'Google', value: 9 },
  { category: 'Cloud', label: 'AWS', value: 28 },
  { category: 'Cloud', label: 'GCP', value: 14 },
  { category: 'Cloud', label: 'Azure', value: 11 },
  { category: 'SaaS', label: 'GitHub', value: 17 },
  { category: 'SaaS', label: 'Slack', value: 8 },
  { category: 'SaaS', label: 'Jira', value: 6 },
]

const sankeyData: SankeyData = {
  nodes: [
    { id: 'alerts', label: 'Alerts' },
    { id: 'triaged', label: 'Triaged' },
    { id: 'auto', label: 'Auto-closed' },
    { id: 'benign', label: 'Benign' },
    { id: 'incident', label: 'Incident' },
  ],
  links: [
    { source: 'alerts', target: 'auto', value: 48 },
    { source: 'alerts', target: 'triaged', value: 34 },
    { source: 'triaged', target: 'benign', value: 22 },
    { source: 'triaged', target: 'incident', value: 12 },
  ],
}

const waterfallData = [
  { label: 'Start', base: 0, delta: 12, positive: true },
  { label: 'Sales', base: 12, delta: 7, positive: true },
  { label: 'Refunds', base: 14, delta: 5, positive: false },
  { label: 'Upsells', base: 14, delta: 9, positive: true },
  { label: 'Churn', base: 12, delta: 11, positive: false },
  { label: 'Net', base: 12, delta: 5, positive: true },
  { label: 'Fees', base: 13, delta: 4, positive: false },
  { label: 'End', base: 13, delta: 8, positive: true },
]

const legendItems = [
  { name: 'Series A', color: 'var(--vis-color0)', gradient: true },
  { name: 'Series B', color: 'var(--vis-color1)', gradient: true },
  { name: 'Series C', color: 'var(--vis-color2)', gradient: true },
]
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Charts">
      <template #actions>
        <Button variant="outline" @click="loading = !loading">
          {{ loading ? 'Show Data' : 'Preview Loading' }}
        </Button>
      </template>
    </PageHeader>

    <div class="grid gap-6 lg:grid-cols-2">
      <LineChart
        title="Line Chart — Monthly Revenue"
        description="Unovis VisXYContainer + VisArea + VisLine + VisCrosshair"
        :data="revenueSeries"
        value-prefix="$"
        :loading="loading"
      />
      <BarChart
        title="Bar Chart — Weekly Signups"
        description="Unovis VisXYContainer + VisGroupedBar"
        :data="signupsSeries"
        :loading="loading"
      />
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <FunnelChart
        title="Conversion Funnel"
        description="Stage-by-stage drop-off with conversion rates"
        :data="conversionFunnel"
        :loading="loading"
      />
      <Card>
        <CardHeader>
          <CardTitle>Sparkline Trend</CardTitle>
          <CardDescription>Compact inline trend visualization</CardDescription>
        </CardHeader>
        <CardContent class="space-y-4">
          <div class="rounded-lg border border-border p-4">
            <div class="mb-2 flex items-baseline justify-between">
              <span class="text-sm font-medium text-foreground">Weekly Active Teams</span>
              <span class="text-lg font-semibold text-title tabular-nums">+18.4%</span>
            </div>
            <SparklineChart :data="sparklineSeries" label="Weekly active teams" :height="56" />
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <DonutChart
        title="Donut Chart — Plan Mix"
        description="Unovis VisSingleContainer + VisDonut"
        :data="planDistribution"
        :loading="loading"
      />

      <Card>
        <CardHeader>
          <CardTitle>Multi-Series Line Chart</CardTitle>
          <CardDescription
            >Revenue vs Expenses using themeable Unovis CSS variables</CardDescription
          >
        </CardHeader>
        <CardContent>
          <VisXYContainer :data="financialSeries" :height="220">
            <VisLine
              :x="idxX"
              :y="(d: MultiSeriesPoint) => d.revenue"
              :curve-type="CurveType.MonotoneX"
              color="var(--vis-color0)"
              :line-width="2"
            />
            <VisLine
              :x="idxX"
              :y="(d: MultiSeriesPoint) => d.expenses"
              :curve-type="CurveType.MonotoneX"
              color="var(--vis-color1)"
              :line-width="2"
            />
            <VisAxis
              type="x"
              :tick-format="(i: number) => financialSeries[Math.round(i)]?.label ?? ''"
              :grid-line="false"
              :num-ticks="financialSeries.length"
            />
            <VisAxis type="y" :domain-line="false" :tick-format="(v: number) => `$${v / 1000}k`" />
            <VisCrosshair
              :template="multiLineCrosshairTemplate"
              :color="['var(--vis-color0)', 'var(--vis-color1)']"
            />
            <VisTooltip />
          </VisXYContainer>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Stacked Area Chart</CardTitle>
          <CardDescription>Weekly traffic by acquisition channel</CardDescription>
        </CardHeader>
        <CardContent>
          <VisXYContainer :data="channelTraffic" :height="220">
            <VisArea
              :x="idxX"
              :y="[
                (d: ChannelPoint) => d.organic,
                (d: ChannelPoint) => d.direct,
                (d: ChannelPoint) => d.referral,
              ]"
              :color="['var(--vis-color0)', 'var(--vis-color1)', 'var(--vis-color2)']"
              :opacity="0.75"
              :curve-type="CurveType.MonotoneX"
            />
            <VisAxis
              type="x"
              :tick-format="(i: number) => channelTraffic[Math.round(i)]?.label ?? ''"
              :grid-line="false"
              :num-ticks="channelTraffic.length"
            />
            <VisAxis type="y" :domain-line="false" />
            <VisCrosshair :template="areaCrosshairTemplate" color="var(--vis-color0)" />
            <VisTooltip />
          </VisXYContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Grouped Bar Chart</CardTitle>
          <CardDescription>Quarterly Desktop vs Mobile orders</CardDescription>
        </CardHeader>
        <CardContent>
          <VisXYContainer :data="quarterSales" :height="220">
            <VisGroupedBar
              :x="idxX"
              :y="[(d: QuarterSales) => d.desktop, (d: QuarterSales) => d.mobile]"
              :color="['var(--vis-color0)', 'var(--vis-color1)']"
              :rounded-corners="4"
            />
            <VisAxis
              type="x"
              :tick-format="(i: number) => quarterSales[Math.round(i)]?.label ?? ''"
              :grid-line="false"
              :num-ticks="quarterSales.length"
            />
            <VisAxis type="y" :domain-line="false" />
            <VisTooltip :triggers="groupedBarTriggers" />
          </VisXYContainer>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Stacked Bar Chart</CardTitle>
          <CardDescription>Support tickets by priority</CardDescription>
        </CardHeader>
        <CardContent>
          <VisXYContainer :data="supportTickets" :height="220">
            <VisStackedBar
              :x="idxX"
              :y="[
                (d: SupportPoint) => d.low,
                (d: SupportPoint) => d.medium,
                (d: SupportPoint) => d.high,
              ]"
              :color="['var(--vis-color2)', 'var(--vis-color3)', 'var(--vis-color4)']"
              :rounded-corners="3"
            />
            <VisAxis
              type="x"
              :tick-format="(i: number) => supportTickets[Math.round(i)]?.label ?? ''"
              :grid-line="false"
              :num-ticks="supportTickets.length"
            />
            <VisAxis type="y" :domain-line="false" />
            <VisTooltip :triggers="stackedBarTriggers" />
          </VisXYContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scatter Plot</CardTitle>
          <CardDescription>Session duration (min) vs order value ($)</CardDescription>
        </CardHeader>
        <CardContent>
          <VisXYContainer :data="sessionOrders" :height="220">
            <VisScatter
              :x="(d: ScatterPoint) => d.duration"
              :y="(d: ScatterPoint) => d.orderValue"
              :size="9"
              color="var(--vis-color1)"
            />
            <VisAxis type="x" label="Minutes" :grid-line="false" />
            <VisAxis :domain-line="false" type="y" :tick-format="(v: number) => `$${v}`" />
            <VisTooltip :triggers="scatterTriggers" />
          </VisXYContainer>
        </CardContent>
      </Card>
    </div>

    <div class="space-y-4 pt-2">
      <div>
        <h2 class="text-lg font-semibold text-title">Built-in Gradient Fills (Unovis 1.9)</h2>
        <p class="text-sm text-muted-foreground">
          Native gradient accessor across Timeline, Nested Donut, Radial Bar, Treemap, Sankey,
          Stacked Bar, Waterfall, and Bullet Legend.
        </p>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <TimelineChart
          title="Timeline — Left to Right Gradient"
          description="Unovis VisTimeline with built-in gradient"
          :data="timelineData"
          :loading="loading"
        />
        <NestedDonutChart
          title="Nested Donut — Radial Per Ring"
          description="Hierarchical breakdown with radial gradient"
          :data="nestedDonutData"
          central-sub-label="Alerts"
          :loading="loading"
        />
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <RadialBarChart
          title="Radial Bar — Radial Per Ring"
          description="Progress rings with gradient fills"
          :data="radialBarData"
          central-sub-label="Avg"
          :loading="loading"
        />
        <TreemapChart
          title="Treemap — Gradient Tiles"
          description="0.95 → 0.9 opacity with 20% lighter end stop"
          :data="treemapData"
          :tile-gradient="
            () => ({
              stops: [
                { offset: 0, opacity: 0.95 },
                { offset: 1, opacity: 0.9, colorShift: 0.2 },
              ],
            })
          "
          :loading="loading"
        />
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <SankeyChart
          title="Sankey — Node Fade & Source → Target Links"
          description="Flow diagram with built-in node and link gradients"
          :data="sankeyData"
          :loading="loading"
        />
        <Card>
          <CardHeader>
            <CardTitle>Horizontal Stacked Bar — Base Fade</CardTitle>
            <CardDescription>Orientation.Horizontal with gradient</CardDescription>
          </CardHeader>
          <CardContent>
            <VisXYContainer :data="supportTickets" :height="240">
              <VisStackedBar
                :x="idxX"
                :y="[
                  (d: SupportPoint) => d.low,
                  (d: SupportPoint) => d.medium,
                  (d: SupportPoint) => d.high,
                ]"
                :color="['var(--vis-color0)', 'var(--vis-color1)', 'var(--vis-color2)']"
                :orientation="Orientation.Horizontal"
                :gradient="true"
                :rounded-corners="3"
              />
              <VisAxis type="x" :domain-line="false" />
              <VisAxis
                type="y"
                :tick-format="(i: number) => supportTickets[Math.round(i)]?.label ?? ''"
                :grid-line="false"
                :num-ticks="supportTickets.length"
              />
              <VisTooltip :triggers="stackedBarTriggers" />
            </VisXYContainer>
          </CardContent>
        </Card>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Stacked Bar — Plot-wide Fade (userSpaceOnUse)</CardTitle>
            <CardDescription>Continuous gradient across the entire plot height</CardDescription>
          </CardHeader>
          <CardContent>
            <VisXYContainer :data="supportTickets" :height="220">
              <VisStackedBar
                :x="idxX"
                :y="[
                  (d: SupportPoint) => d.low,
                  (d: SupportPoint) => d.medium,
                  (d: SupportPoint) => d.high,
                ]"
                :color="['var(--vis-color0)', 'var(--vis-color1)', 'var(--vis-color2)']"
                :gradient="() => ({ units: GradientUnits.UserSpaceOnUse })"
                :rounded-corners="3"
              />
              <VisAxis
                type="x"
                :tick-format="(i: number) => supportTickets[Math.round(i)]?.label ?? ''"
                :grid-line="false"
                :num-ticks="supportTickets.length"
              />
              <VisAxis type="y" :domain-line="false" />
              <VisTooltip :triggers="stackedBarTriggers" />
            </VisXYContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Waterfall &amp; Bullet Legend</CardTitle>
            <CardDescription>StackedBar baseline waterfall + gradient bullets</CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <VisXYContainer :data="waterfallData" :height="180">
              <VisStackedBar
                :x="idxX"
                :y="(d: (typeof waterfallData)[number]) => d.delta"
                :baseline="(d: (typeof waterfallData)[number]) => d.base"
                :color="
                  (d: (typeof waterfallData)[number]) =>
                    d.positive ? 'var(--vis-color2)' : 'var(--vis-color4)'
                "
                :gradient="true"
                :rounded-corners="3"
              />
              <VisAxis
                type="x"
                :tick-format="(i: number) => waterfallData[Math.round(i)]?.label ?? ''"
                :grid-line="false"
                :num-ticks="waterfallData.length"
              />
              <VisAxis type="y" :domain-line="false" />
            </VisXYContainer>
            <div class="pt-1">
              <VisBulletLegend :items="legendItems" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
