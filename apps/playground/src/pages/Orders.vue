<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Eye } from '@lucide/vue'
import {
  Button,
  DataTable,
  PageHeader,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  StatusBadge,
  formatCurrency,
  type DataTableColumn,
  type DataTableFilter,
  type DataTableQueryState,
} from '@flipozo/admin-ui'
import { mockApi } from '@/services/mock-api'
import type { DemoOrderRecord } from '@/mocks/data'

const router = useRouter()
const rows = ref<DemoOrderRecord[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 8
const loading = ref(true)
const error = ref<string | null>(null)
const selectedOrder = ref<DemoOrderRecord | null>(null)
const sheetOpen = ref(false)

let requestSequence = 0
let lastQuery: DataTableQueryState = { page: 1, pageSize, search: '', filters: {} }

const columns: DataTableColumn<DemoOrderRecord>[] = [
  { id: 'orderNumber', header: 'Order', accessorKey: 'orderNumber', sortable: true },
  { id: 'customer', header: 'Customer', accessorKey: 'customer', sortable: true },
  { id: 'itemsCount', header: 'Items', accessorKey: 'itemsCount', align: 'right', sortable: true },
  { id: 'total', header: 'Total', accessorKey: 'total', align: 'right', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
  { id: 'createdAt', header: 'Date', accessorKey: 'createdAt', sortable: true },
]

const filters: DataTableFilter[] = [
  {
    key: 'status',
    label: 'Statuses',
    options: [
      { label: 'Completed', value: 'completed' },
      { label: 'Processing', value: 'processing' },
      { label: 'Pending', value: 'pending' },
      { label: 'Cancelled', value: 'cancelled' },
    ],
  },
]

async function fetchOrders(query: DataTableQueryState) {
  lastQuery = query
  const currentSeq = ++requestSequence
  loading.value = true
  error.value = null
  try {
    const res = await mockApi.listOrdersServer(query)
    if (currentSeq !== requestSequence) return
    rows.value = res.rows
    total.value = res.total
    page.value = query.page
  } catch (err) {
    if (currentSeq !== requestSequence) return
    error.value = err instanceof Error ? err.message : 'Failed to load orders.'
  } finally {
    if (currentSeq === requestSequence) {
      loading.value = false
    }
  }
}

function openDetails(order: DemoOrderRecord) {
  router.push(`/orders/${order.id}`)
}

onMounted(() => fetchOrders(lastQuery))
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Orders">
      <template #actions>
        <Button @click="router.push('/orders/create')">Create Order</Button>
      </template>
    </PageHeader>

    <DataTable
      :rows="rows"
      :columns="columns"
      :get-row-id="(r) => r.id"
      mode="server"
      :total="total"
      :page="page"
      :page-size="pageSize"
      :loading="loading"
      :error="error"
      :filters="filters"
      search-placeholder="Search order # or customer..."
      @query-change="fetchOrders"
      @retry="fetchOrders(lastQuery)"
    >
      <template #cell-total="{ row }">
        {{ formatCurrency(row.total) }}
      </template>
      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>
      <template #actions="{ row }">
        <Button variant="ghost" size="sm" @click="openDetails(row)">
          <Eye class="h-4 w-4" aria-hidden="true" />
          Inspect
        </Button>
      </template>
    </DataTable>

    <Sheet v-model:open="sheetOpen">
      <SheetContent v-if="selectedOrder" side="right">
        <SheetHeader>
          <SheetTitle>{{ selectedOrder.orderNumber }}</SheetTitle>
          <SheetDescription>Order summary and billing details</SheetDescription>
        </SheetHeader>

        <dl class="space-y-3 border-y border-border py-4 text-sm">
          <div class="flex justify-between">
            <dt class="text-muted-foreground">Customer</dt>
            <dd class="font-medium">{{ selectedOrder.customer }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-muted-foreground">Billing Email</dt>
            <dd class="font-medium">{{ selectedOrder.email }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-muted-foreground">Status</dt>
            <dd><StatusBadge :status="selectedOrder.status" /></dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-muted-foreground">Items</dt>
            <dd class="tabular-nums">{{ selectedOrder.itemsCount }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-muted-foreground">Total</dt>
            <dd class="tabular-nums font-semibold">{{ formatCurrency(selectedOrder.total) }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-muted-foreground">Created</dt>
            <dd>{{ selectedOrder.createdAt }}</dd>
          </div>
        </dl>

        <SheetFooter>
          <Button variant="outline" @click="sheetOpen = false">Close</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  </div>
</template>
