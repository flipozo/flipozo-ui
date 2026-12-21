<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronDown, Eye } from '@lucide/vue'
import {
  ActionMenu,
  Button,
  DataTable,
  PageHeader,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Separator,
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
const pageSize = 10
const loading = ref(true)
const error = ref<string | null>(null)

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
      <template #cell-customer="{ row }">
        <Popover>
          <PopoverTrigger as-child>
            <button
              type="button"
              class="group inline-flex max-w-[140px] items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <span class="truncate">{{ row.customer }}</span>
              <ChevronDown
                class="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" class="w-64 p-4">
            <div class="space-y-3">
              <div class="space-y-1">
                <p class="text-sm font-semibold text-foreground">{{ row.customer }}</p>
                <p class="text-xs text-muted-foreground">1 Order · India</p>
              </div>
              <Separator />
              <p class="truncate text-sm text-foreground">
                {{ row.email || 'customer@example.com' }}
              </p>
              <Button variant="outline" size="sm" class="w-full" @click="openDetails(row)">
                View Customer
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </template>
      <template #cell-total="{ row }">
        {{ formatCurrency(row.total) }}
      </template>
      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>
      <template #actions="{ row }">
        <ActionMenu
          variant="dots"
          :aria-label="`Actions for ${row.orderNumber}`"
          :items="[{ label: 'Inspect', icon: Eye, onSelect: () => openDetails(row) }]"
        />
      </template>
    </DataTable>
  </div>
</template>
