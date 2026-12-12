<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { DollarSign, Package, ShoppingCart, Users } from '@lucide/vue'
import {
  BarChart,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DonutChart,
  GettingStarted,
  LineChart,
  PageHeader,
  RecentActivities,
  StatsCard,
  StatusBadge,
  formatCurrency,
  type ChartDatum,
  type GettingStartedItem,
  type RecentActivityItem,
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

const gettingStartedItems = ref<GettingStartedItem[]>([
  { id: 'pages', label: 'Setup Pages', completed: false },
  { id: 'store-details', label: 'Add Details to Store', completed: true },
  { id: 'first-product', label: 'Add Your First Product', completed: true },
  { id: 'payments', label: 'Setup Payment Methods', completed: true },
  { id: 'bricks', label: 'Install Bricks Addon', completed: true },
])

function toggleGettingStartedItem(id: string) {
  const item = gettingStartedItems.value.find((entry) => entry.id === id)
  if (item) {
    item.completed = !item.completed
  }
}

const recentActivities: RecentActivityItem[] = [
  {
    id: 'act-1',
    title: 'Order status updated',
    timestamp: 'October 24, 2026 12:21 pm',
    description: 'Order status has been updated from on-hold to processing',
    actor: 'By Abhishek',
    period: 'today',
  },
  {
    id: 'act-2',
    title: 'Order status updated',
    timestamp: 'October 24, 2026 12:21 pm',
    description: 'Order status has been updated from processing to completed',
    actor: 'By Abhishek',
    period: 'today',
  },
  {
    id: 'act-3',
    title: 'Order Created',
    timestamp: 'October 24, 2026 12:21 pm',
    description: 'Order #1042 was placed via Stripe Checkout',
    actor: 'By Elena Vance',
    period: 'yesterday',
  },
  {
    id: 'act-4',
    title: 'Product published',
    timestamp: 'October 22, 2026 04:15 pm',
    description: 'New SKU "Starter Bundle" is now live in catalog',
    actor: 'By Abhishek',
    period: 'week',
  },
]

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
    <PageHeader title="Dashboard">
      <template #actions>
        <Button as="a" href="/users/new">Invite User</Button>
      </template>
    </PageHeader>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div class="min-w-0 space-y-6">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            title="Monthly Revenue"
            :value="formatCurrency(42650)"
            change="+11.6%"
            trend="up"
            description="vs last month"
            :icon="DollarSign"
            tone="blue"
            :loading="loading"
          />
          <StatsCard
            title="Active Users"
            value="1,284"
            change="+4.2%"
            trend="up"
            description="vs last month"
            :icon="Users"
            tone="amber"
            :loading="loading"
          />
          <StatsCard
            title="Orders (Page 1)"
            :value="formatCurrency(totalRevenue)"
            change="-1.4%"
            trend="down"
            description="refunds adjusted"
            :icon="ShoppingCart"
            tone="rose"
            :loading="loading"
          />
          <StatsCard
            title="Catalog SKUs"
            value="48"
            change="0.0%"
            trend="neutral"
            description="5 active bundles"
            :icon="Package"
            tone="violet"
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

      <Card class="h-fit">
        <CardContent class="p-5">
          <GettingStarted
            :items="gettingStartedItems"
            @toggle="toggleGettingStartedItem"
          />
          <div class="my-5 border-t border-dashed border-border" />
          <RecentActivities
            subtitle="6 new activities"
            :items="recentActivities"
          />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
