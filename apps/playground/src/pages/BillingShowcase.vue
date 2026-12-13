<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { CreditCard, DollarSign, FileText, Users } from '@lucide/vue'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  DataTable,
  PageHeader,
  Progress,
  StatsCard,
  StatusBadge,
  useToast,
  type DataTableColumn,
} from '@flipozo/admin-ui'

const route = useRoute()
const toast = useToast()

const variant = computed(() => String(route.params.variant || 'basic'))

const titleMap: Record<string, string> = {
  basic: 'Billing — Basic',
  enterprise: 'Billing — Enterprise',
  plans: 'Plans',
  history: 'Billing History',
}

const pageTitle = computed(() => titleMap[variant.value] ?? 'Billing')

interface InvoiceRow {
  id: string
  invoice: string
  date: string
  amount: string
  status: string
}

const invoices: InvoiceRow[] = [
  { id: '1', invoice: 'INV-2026-012', date: '2026-12-01', amount: '$149.00', status: 'completed' },
  { id: '2', invoice: 'INV-2026-011', date: '2026-11-01', amount: '$149.00', status: 'completed' },
  { id: '3', invoice: 'INV-2026-010', date: '2026-10-01', amount: '$149.00', status: 'completed' },
  { id: '4', invoice: 'INV-2026-009', date: '2026-09-01', amount: '$99.00', status: 'pending' },
]

const invoiceColumns: DataTableColumn<InvoiceRow>[] = [
  { id: 'invoice', header: 'Invoice', accessorKey: 'invoice', sortable: true },
  { id: 'date', header: 'Date', accessorKey: 'date', sortable: true },
  { id: 'amount', header: 'Amount', accessorKey: 'amount', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
]

const plans = [
  {
    name: 'Starter',
    price: '$29',
    desc: 'For small teams getting started.',
    features: ['5 seats', 'Basic reports', 'Email support'],
  },
  {
    name: 'Pro',
    price: '$149',
    desc: 'For growing SaaS operations.',
    features: ['25 seats', 'Advanced filters', 'Priority support'],
    current: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    desc: 'For large organizations.',
    features: ['Unlimited seats', 'SSO & SAML', 'Dedicated SLA'],
  },
]
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="pageTitle" />

    <!-- Basic -->
    <div v-if="variant === 'basic'" class="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader class="flex flex-row items-start justify-between">
          <div>
            <CardTitle>Pro Plan</CardTitle>
            <CardDescription>Billed monthly at $149.00</CardDescription>
          </div>
          <Badge variant="success">Active</Badge>
        </CardHeader>
        <CardContent class="space-y-3">
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">Seats used</span>
            <span class="font-medium text-foreground">12 / 25</span>
          </div>
          <Progress :model-value="48" />
        </CardContent>
        <CardFooter class="flex justify-end gap-2">
          <Button variant="outline" @click="toast.info('Manage plan clicked')">Manage Plan</Button>
          <Button @click="toast.success('Upgrade flow opened')">Upgrade</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
          <CardDescription>Primary card charged on renewal.</CardDescription>
        </CardHeader>
        <CardContent class="flex items-center justify-between text-sm">
          <div>
            <p class="font-medium text-title">Visa ending in 4242</p>
            <p class="text-muted-foreground">Expires 09 / 2028</p>
          </div>
          <Button variant="outline" @click="toast.info('Update payment method')">Update</Button>
        </CardContent>
      </Card>
    </div>

    <!-- Enterprise -->
    <div v-else-if="variant === 'enterprise'" class="space-y-6">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Annual Contract"
          value="$24,000"
          delta="Renews Jan 2027"
          :icon="DollarSign"
        />
        <StatsCard title="Licensed Seats" value="180 / 250" delta="72% utilized" :icon="Users" />
        <StatsCard title="Open Invoices" value="0" delta="All settled" :icon="FileText" />
        <StatsCard
          title="Payment Terms"
          value="Net 30"
          delta="Invoice billing"
          :icon="CreditCard"
        />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Enterprise SLA</CardTitle>
          <CardDescription
            >99.99% uptime guarantee with dedicated technical account manager.</CardDescription
          >
        </CardHeader>
        <CardFooter class="flex justify-end">
          <Button @click="toast.info('Account manager contacted')">Contact Account Manager</Button>
        </CardFooter>
      </Card>
    </div>

    <!-- Plans -->
    <div v-else-if="variant === 'plans'" class="grid gap-4 md:grid-cols-3">
      <Card v-for="plan in plans" :key="plan.name" class="flex flex-col">
        <CardHeader>
          <div class="flex items-center justify-between">
            <CardTitle>{{ plan.name }}</CardTitle>
            <Badge v-if="plan.current" variant="success">Current</Badge>
          </div>
          <CardDescription>{{ plan.desc }}</CardDescription>
        </CardHeader>
        <CardContent class="flex-1 space-y-4">
          <p class="text-2xl font-semibold text-title">
            {{ plan.price
            }}<span v-if="plan.price !== 'Custom'" class="text-sm font-normal text-muted-foreground"
              >/mo</span
            >
          </p>
          <ul class="space-y-1.5 text-sm text-foreground">
            <li v-for="f in plan.features" :key="f">• {{ f }}</li>
          </ul>
        </CardContent>
        <CardFooter>
          <Button
            class="w-full"
            :variant="plan.current ? 'outline' : 'primary'"
            @click="toast.success(`Selected ${plan.name} plan (demo)`)"
          >
            {{ plan.current ? 'Current Plan' : 'Choose Plan' }}
          </Button>
        </CardFooter>
      </Card>
    </div>

    <!-- Billing History -->
    <DataTable
      v-else
      mode="client"
      :columns="invoiceColumns"
      :rows="invoices"
      :get-row-id="(r) => r.id"
      search-placeholder="Search invoices..."
    >
      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>
    </DataTable>
  </div>
</template>
