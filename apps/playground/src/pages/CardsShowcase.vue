<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Activity, DollarSign, RefreshCw, ShoppingCart, Trash2, Users } from '@lucide/vue'
import {
  Badge,
  BarChart,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  LineChart,
  PageHeader,
  Progress,
  StatsCard,
  useToast,
} from '@flipozo/admin-ui'

const route = useRoute()
const toast = useToast()

const variant = computed(() => String(route.params.variant || 'basic'))

const titleMap: Record<string, string> = {
  basic: 'Cards — Basic',
  advance: 'Cards — Advance',
  statistics: 'Cards — Statistics',
  analytics: 'Cards — Analytics',
  actions: 'Cards — Actions',
}

const pageTitle = computed(() => titleMap[variant.value] ?? 'Cards')

const refreshing = ref(false)
function triggerRefresh() {
  refreshing.value = true
  setTimeout(() => {
    refreshing.value = false
    toast.success('Card data refreshed')
  }, 600)
}

const monthlyRevenue = [
  { label: 'Jan', value: 18400 },
  { label: 'Feb', value: 21200 },
  { label: 'Mar', value: 19800 },
  { label: 'Apr', value: 26500 },
  { label: 'May', value: 29100 },
  { label: 'Jun', value: 32400 },
]

const channelOrders = [
  { label: 'Web', value: 420 },
  { label: 'Mobile', value: 310 },
  { label: 'API', value: 185 },
  { label: 'POS', value: 96 },
]
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="pageTitle" />

    <!-- Basic Cards -->
    <div v-if="variant === 'basic'" class="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Starter Plan</CardTitle>
          <CardDescription>For small teams getting started with analytics.</CardDescription>
        </CardHeader>
        <CardContent>
          <p class="text-sm text-foreground">
            Includes up to 5 team members, automated daily reports, and email support.
          </p>
        </CardContent>
        <CardFooter class="flex justify-end">
          <Button variant="outline">Learn More</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Workspace Summary</CardTitle>
          <CardDescription>Current billing cycle status.</CardDescription>
        </CardHeader>
        <CardContent class="space-y-2">
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted-foreground">Status</span>
            <Badge variant="success">Active</Badge>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted-foreground">Members</span>
            <span class="font-medium text-foreground">12 / 25</span>
          </div>
        </CardContent>
        <CardFooter class="flex justify-end gap-2">
          <Button variant="outline">Manage</Button>
          <Button>Upgrade</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick Note</CardTitle>
          <CardDescription>Simple content card without footer actions.</CardDescription>
        </CardHeader>
        <CardContent>
          <p class="text-sm text-foreground">
            Cards use a unified 8px border radius, white surface background, and subtle border
            token.
          </p>
        </CardContent>
      </Card>
    </div>

    <!-- Advance Cards -->
    <div v-else-if="variant === 'advance'" class="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader class="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Storage Quota</CardTitle>
            <CardDescription>Object storage usage across all buckets.</CardDescription>
          </div>
          <Badge variant="info">72% used</Badge>
        </CardHeader>
        <CardContent class="space-y-4">
          <Progress :model-value="72" />
          <div class="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p class="text-muted-foreground">Media</p>
              <p class="font-semibold text-title">42.1 GB</p>
            </div>
            <div>
              <p class="text-muted-foreground">Backups</p>
              <p class="font-semibold text-title">24.8 GB</p>
            </div>
            <div>
              <p class="text-muted-foreground">Logs</p>
              <p class="font-semibold text-title">5.1 GB</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Deployment Pipeline</CardTitle>
            <CardDescription>Latest production rollout status.</CardDescription>
          </div>
          <Badge variant="success">Healthy</Badge>
        </CardHeader>
        <CardContent class="space-y-3 text-sm">
          <div class="flex items-center justify-between border-b border-border pb-2">
            <span class="text-foreground">Build &amp; Typecheck</span>
            <Badge variant="success">Passed</Badge>
          </div>
          <div class="flex items-center justify-between border-b border-border pb-2">
            <span class="text-foreground">Unit &amp; E2E Tests</span>
            <Badge variant="success">Passed</Badge>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-foreground">CDN Propagation</span>
            <Badge variant="info">In Progress</Badge>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Statistics Cards -->
    <div v-else-if="variant === 'statistics'" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Total Revenue"
        value="$48,290"
        delta="+12.4% vs last month"
        trend="up"
        :icon="DollarSign"
      />
      <StatsCard
        title="Active Users"
        value="2,841"
        delta="+8.1% vs last month"
        trend="up"
        :icon="Users"
      />
      <StatsCard
        title="Orders"
        value="1,011"
        delta="-2.3% vs last month"
        trend="down"
        :icon="ShoppingCart"
      />
      <StatsCard
        title="Conversion Rate"
        value="3.84%"
        delta="+0.4% vs last month"
        trend="up"
        :icon="Activity"
      />
    </div>

    <!-- Analytics Cards -->
    <div v-else-if="variant === 'analytics'" class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Monthly Revenue</CardTitle>
          <CardDescription>Recurring revenue trend for the last 6 months.</CardDescription>
        </CardHeader>
        <CardContent>
          <LineChart :data="monthlyRevenue" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Orders by Channel</CardTitle>
          <CardDescription>Distribution across checkout surfaces.</CardDescription>
        </CardHeader>
        <CardContent>
          <BarChart :data="channelOrders" />
        </CardContent>
      </Card>
    </div>

    <!-- Actions Cards -->
    <div v-else class="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader class="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Sync Inventory</CardTitle>
            <CardDescription
              >Manually refresh catalog counts from the warehouse API.</CardDescription
            >
          </div>
          <Button variant="outline" :loading="refreshing" @click="triggerRefresh">
            <RefreshCw class="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          <p class="text-sm text-muted-foreground">
            Last synchronized 4 minutes ago. 1,248 SKUs up to date.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Danger Zone</CardTitle>
            <CardDescription>Clear cached demo records from this workspace.</CardDescription>
          </div>
          <Button
            variant="destructive"
            @click="toast.info('Demo action triggered (no data removed)')"
          >
            <Trash2 class="h-4 w-4" aria-hidden="true" />
            Reset
          </Button>
        </CardHeader>
        <CardContent>
          <p class="text-sm text-muted-foreground">
            This action is illustrative and does not modify backend data.
          </p>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
