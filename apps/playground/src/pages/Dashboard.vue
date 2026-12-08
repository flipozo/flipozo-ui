<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { DollarSign, Package, ShoppingCart, Users } from 'lucide-vue-next'
import {
  BarChart,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DonutChart,
  LineChart,
  PageHeader,
  StatsCard,
  StatusBadge,
  formatCurrency,
  type ChartDatum,
} from '@flipozo/admin-ui'
import { mockApi } from '@/services/mock-api'
import type { DemoOrderRecord } from '@/mocks/data'

const loading = ref(true)
const recentOrders = ref<DemoOrderRecord[]>([])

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

const totalRevenue = computed(() =>
  recentOrders.value.reduce((sum, item) => sum + item.total, 0),
)

onMounted(async () => {
  try {
    const res = await mockApi.listOrdersServer({
      page: 1,
      pageSize: 5,
      search: '',
      filters: {},
    })
    recentOrders.value = res.rows
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      title="Dashboard"
      description="Overview of workspace metrics, revenue trends, and recent orders."
    >
      <template #actions>
        <Button as="a" href="/users/new" size="sm">Invite User</Button>
      </template>
    </PageHeader>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatsCard
        title="Monthly Revenue"
        :value="formatCurrency(42650)"
        change="+11.6%"
        trend="up"
        description="vs last month"
        :icon="DollarSign"
        :loading="loading"
      />
      <StatsCard
        title="Active Users"
        value="1,284"
        change="+4.2%"
        trend="up"
        description="vs last month"
        :icon="Users"
        :loading="loading"
      />
      <StatsCard
        title="Orders (Page 1)"
        :value="formatCurrency(totalRevenue)"
        change="-1.4%"
        trend="down"
        description="refunds adjusted"
        :icon="ShoppingCart"
        :loading="loading"
      />
      <StatsCard
        title="Catalog SKUs"
        value="48"
        change="0.0%"
        trend="neutral"
        description="5 active bundles"
        :icon="Package"
        :loading="loading"
      />
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <LineChart
        title="Monthly Revenue"
        description="Gross subscription revenue over the last 6 months"
        :data="revenueSeries"
        value-prefix="$"
        :loading="loading"
      />
      <BarChart
        title="Weekly Signups"
        description="New workspace registrations by day"
        :data="signupsSeries"
        :loading="loading"
      />
    </div>

    <div class="grid gap-6 lg:grid-cols-3">
      <DonutChart
        title="Plan Mix"
        description="Active customer subscriptions"
        :data="planDistribution"
        :loading="loading"
      />

      <Card class="lg:col-span-2">
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>Latest transactions across all billing accounts</CardDescription>
        </CardHeader>
        <CardContent>
          <div class="divide-y divide-border">
            <div
              v-for="order in recentOrders"
              :key="order.id"
              class="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <div class="min-w-0">
                <p class="font-medium text-foreground">
                  {{ order.orderNumber }} · {{ order.customer }}
                </p>
                <p class="truncate text-xs text-muted-foreground">{{ order.email }}</p>
              </div>
              <div class="flex items-center gap-3 shrink-0">
                <StatusBadge :status="order.status" />
                <span class="tabular-nums font-medium">{{ formatCurrency(order.total) }}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
