<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Copy, MoreVertical } from '@lucide/vue'
import {
  Badge,
  Button,
  DataTable,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  PageHeader,
  formatCurrency,
  useToast,
  type DataTableColumn,
  type DataTableFilter,
} from '@flipozo/admin-ui'
import { INITIAL_COUPONS, type DemoCouponRecord } from '@/mocks/data'

const router = useRouter()
const toast = useToast()

const rows = ref<DemoCouponRecord[]>([...INITIAL_COUPONS])

const columns: DataTableColumn<DemoCouponRecord>[] = [
  { id: 'numericId', header: 'ID', accessorKey: 'numericId', sortable: true },
  { id: 'title', header: 'Title', accessorKey: 'title', sortable: true },
  { id: 'code', header: 'Code', accessorKey: 'code', sortable: true },
  { id: 'amount', header: 'Amount', accessorKey: 'amount', sortable: true },
  { id: 'usageCount', header: 'Usage', accessorKey: 'usageCount', sortable: true },
  { id: 'stackable', header: 'Stackable', accessorKey: 'stackable' },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
  { id: 'endDate', header: 'Expiry Date', accessorKey: 'endDate' },
  { id: 'actions', header: 'Actions', align: 'right', hideable: false },
]

const filters: DataTableFilter[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'Active', value: 'active' },
      { label: 'Inactive', value: 'disabled' },
    ],
  },
]

async function copyCode(code: string) {
  await navigator.clipboard.writeText(code)
  toast.success(`Copied ${code}`)
}

function formatAmount(row: DemoCouponRecord): string {
  return row.type === 'percentage' ? `${row.amount}%` : formatCurrency(row.amount)
}

function formatUsage(row: DemoCouponRecord): string {
  return `${row.usageCount} / ${row.usageLimit ? row.usageLimit : 'Unlimited'}`
}

function duplicateCoupon(row: DemoCouponRecord) {
  const nextId = Math.max(...rows.value.map((r) => r.numericId), 0) + 1
  rows.value.unshift({
    ...row,
    id: `cpn-${nextId}`,
    numericId: nextId,
    title: `${row.title} (Copy)`,
    code: `${row.code}${nextId}`,
    usageCount: 0,
  })
  toast.success('Coupon duplicated')
}

function deleteCoupon(id: string) {
  rows.value = rows.value.filter((r) => r.id !== id)
  toast.info('Coupon deleted')
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Coupons">
      <template #actions>
        <Button @click="router.push('/coupons/create')">Add Coupon</Button>
      </template>
    </PageHeader>

    <DataTable
      mode="client"
      :columns="columns"
      :rows="rows"
      :get-row-id="(r) => r.id"
      :filters="filters"
      search-placeholder="Search coupons..."
    >
      <template #cell-numericId="{ row }">
        <span class="text-foreground">#{{ row.numericId }}</span>
      </template>

      <template #cell-title="{ row }">
        <button
          type="button"
          class="font-medium text-foreground hover:text-primary cursor-pointer"
          @click="router.push(`/coupons/${row.id}/edit`)"
        >
          {{ row.title }}
        </button>
      </template>

      <template #cell-code="{ row }">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-info-subtle px-2 py-1 text-xs font-medium text-info hover:opacity-85"
          @click="copyCode(row.code)"
        >
          <Copy class="h-3 w-3" aria-hidden="true" />
          {{ row.code }}
        </button>
      </template>

      <template #cell-amount="{ row }">
        <span>{{ formatAmount(row) }}</span>
      </template>

      <template #cell-usageCount="{ row }">
        <span>{{ formatUsage(row) }}</span>
      </template>

      <template #cell-stackable="{ row }">
        <span>{{ row.stackable ? 'Yes' : 'No' }}</span>
      </template>

      <template #cell-status="{ row }">
        <Badge
          :variant="
            row.status === 'active' ? 'success' : row.status === 'expired' ? 'destructive' : 'info'
          "
        >
          {{
            row.status === 'active' ? 'Active' : row.status === 'expired' ? 'Expired' : 'Disabled'
          }}
        </Badge>
      </template>

      <template #cell-endDate="{ row }">
        <span class="text-muted-foreground">{{
          row.endDate ? row.endDate.split('T')[0] : 'n/a'
        }}</span>
      </template>

      <template #cell-actions="{ row }">
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" size="icon" aria-label="Coupon actions">
              <MoreVertical class="h-4 w-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem @select="router.push(`/coupons/${row.id}/edit`)"
              >Edit</DropdownMenuItem
            >
            <DropdownMenuItem @select="duplicateCoupon(row)">Duplicate</DropdownMenuItem>
            <DropdownMenuItem class="text-destructive" @select="deleteCoupon(row.id)"
              >Delete</DropdownMenuItem
            >
          </DropdownMenuContent>
        </DropdownMenu>
      </template>
    </DataTable>
  </div>
</template>
