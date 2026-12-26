<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Pencil, Trash2 } from '@lucide/vue'
import {
  ActionMenu,
  Button,
  ConfirmDialog,
  DataTable,
  EntityCell,
  PageHeader,
  Rating,
  StatusBadge,
  formatCurrency,
  useToast,
  type DataTableColumn,
  type DataTableFilter,
} from '@flipozo/admin-ui'
import { mockApi } from '@/services/mock-api'
import type { DemoProductRecord } from '@/mocks/data'

const router = useRouter()
const toast = useToast()
const products = ref<DemoProductRecord[]>([])
const loading = ref(true)

const deleteDialogOpen = ref(false)
const deletingProduct = ref<DemoProductRecord | null>(null)

function promptDelete(product: DemoProductRecord) {
  deletingProduct.value = product
  deleteDialogOpen.value = true
}

function productRating(row: DemoProductRecord): number {
  return Number((row as unknown as Record<string, unknown>).rating ?? 4)
}

function productReviewCount(row: DemoProductRecord): number {
  return Number((row as unknown as Record<string, unknown>).reviewCount ?? 0)
}

function confirmDelete() {
  if (!deletingProduct.value) return
  const target = deletingProduct.value
  products.value = products.value.filter((p) => p.id !== target.id)
  toast.success('Product deleted', `${target.name} removed.`)
  deleteDialogOpen.value = false
  deletingProduct.value = null
}

const columns: DataTableColumn<DemoProductRecord>[] = [
  { id: 'name', header: 'Product', accessorKey: 'name', sortable: true },
  { id: 'category', header: 'Category', accessorKey: 'category', sortable: true },
  { id: 'price', header: 'Price', accessorKey: 'price', sortable: true, align: 'right' },
  { id: 'stock', header: 'Stock', accessorKey: 'stock', sortable: true, align: 'right' },
  { id: 'rating', header: 'Review' },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
]

const filters: DataTableFilter[] = [
  {
    key: 'status',
    label: 'Statuses',
    options: [
      { label: 'Active', value: 'active' },
      { label: 'Draft', value: 'draft' },
      { label: 'Out of stock', value: 'out_of_stock' },
    ],
  },
]

async function loadProducts() {
  loading.value = true
  try {
    products.value = await mockApi.listProducts()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  router.push('/products/create')
}

function openEdit(item: DemoProductRecord) {
  router.push(`/products/${item.id}/edit`)
}

onMounted(loadProducts)
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Products">
      <template #actions>
        <ActionMenu
          variant="outline"
          open-on-hover
          align="end"
          :items="[
            { label: 'Refresh list', onSelect: () => loadProducts() },
            {
              label: 'Export CSV',
              onSelect: () => toast.info('Export queued', 'Products CSV is being prepared.'),
            },
          ]"
        />
        <Button @click="openCreate">Add Product</Button>
      </template>
    </PageHeader>

    <DataTable
      :rows="products"
      :columns="columns"
      :get-row-id="(r) => r.id"
      mode="client"
      :loading="loading"
      :filters="filters"
      search-placeholder="Search products..."
    >
      <template #cell-name="{ row }">
        <EntityCell variant="product" :title="row.name" :meta="row.sku" />
      </template>
      <template #cell-price="{ row }">
        {{ formatCurrency(row.price) }}
      </template>
      <template #cell-rating="{ row }">
        <div class="flex items-center gap-2">
          <Rating :model-value="productRating(row)" empty-style="filled" readonly />
          <span class="text-xs text-muted-foreground">({{ productReviewCount(row) }})</span>
        </div>
      </template>
      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>
      <template #actions="{ row }">
        <ActionMenu
          variant="dots"
          :aria-label="`Actions for ${row.name}`"
          :items="[
            { label: 'Edit', icon: Pencil, onSelect: () => openEdit(row) },
            {
              label: 'Delete',
              icon: Trash2,
              destructive: true,
              onSelect: () => promptDelete(row),
            },
          ]"
        />
      </template>
    </DataTable>

    <ConfirmDialog
      v-model:open="deleteDialogOpen"
      title="Confirm Delete!"
      :description="`Are you sure you want to delete this product : ${deletingProduct?.name ?? ''} ?`"
      confirm-label="Yes, Delete!"
      @confirm="confirmDelete"
    />
  </div>
</template>
