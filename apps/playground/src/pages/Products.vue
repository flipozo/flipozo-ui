<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ChevronDown, Pencil } from '@lucide/vue'
import {
  Button,
  DataTable,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  FormField,
  Input,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  StatusBadge,
  formatCurrency,
  useToast,
  type DataTableColumn,
  type DataTableFilter,
} from '@flipozo/admin-ui'
import { mockApi } from '@/services/mock-api'
import type { DemoProductRecord } from '@/mocks/data'

const moreActionsOpen = ref(false)
const moreActionsOpenedByHover = ref(false)
let moreActionsTimer: ReturnType<typeof setTimeout> | null = null

function openMoreActions() {
  if (moreActionsTimer) {
    clearTimeout(moreActionsTimer)
    moreActionsTimer = null
  }
  moreActionsOpenedByHover.value = true
  moreActionsOpen.value = true
}

function closeMoreActions() {
  if (moreActionsTimer) clearTimeout(moreActionsTimer)
  moreActionsTimer = setTimeout(() => {
    moreActionsOpen.value = false
  }, 120)
}

const toast = useToast()
const products = ref<DemoProductRecord[]>([])
const loading = ref(true)

const dialogOpen = ref(false)
const saving = ref(false)
const editingId = ref<string | undefined>(undefined)
const form = ref({
  sku: '',
  name: '',
  category: 'Software',
  price: '49',
  stock: '100',
  status: 'active' as DemoProductRecord['status'],
})

const columns: DataTableColumn<DemoProductRecord>[] = [
  { id: 'sku', header: 'SKU', accessorKey: 'sku', sortable: true },
  { id: 'name', header: 'Product', accessorKey: 'name', sortable: true },
  { id: 'category', header: 'Category', accessorKey: 'category', sortable: true },
  { id: 'price', header: 'Price', accessorKey: 'price', sortable: true, align: 'right' },
  { id: 'stock', header: 'Stock', accessorKey: 'stock', sortable: true, align: 'right' },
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
  editingId.value = undefined
  form.value = {
    sku: '',
    name: '',
    category: 'Software',
    price: '49',
    stock: '100',
    status: 'active',
  }
  dialogOpen.value = true
}

function openEdit(item: DemoProductRecord) {
  editingId.value = item.id
  form.value = {
    sku: item.sku,
    name: item.name,
    category: item.category,
    price: String(item.price),
    stock: String(item.stock),
    status: item.status,
  }
  dialogOpen.value = true
}

async function saveProduct() {
  if (!form.value.name.trim() || !form.value.sku.trim()) {
    toast.error('Missing fields', 'SKU and Product name are required.')
    return
  }
  saving.value = true
  try {
    await mockApi.saveProduct({
      id: editingId.value,
      sku: form.value.sku.trim(),
      name: form.value.name.trim(),
      category: form.value.category,
      price: Number(form.value.price) || 0,
      stock: Number(form.value.stock) || 0,
      status: form.value.status,
    })
    toast.success(editingId.value ? 'Product updated' : 'Product created', form.value.name)
    dialogOpen.value = false
    await loadProducts()
  } finally {
    saving.value = false
  }
}

onMounted(loadProducts)
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Products">
      <template #actions>
        <DropdownMenu v-model:open="moreActionsOpen" :modal="false">
          <DropdownMenuTrigger>
            <Button
              variant="outline"
              class="hover:bg-[#f5f6f7]"
              @mouseenter="openMoreActions"
              @mouseleave="closeMoreActions"
              @keydown="moreActionsOpenedByHover = false"
            >
              More actions
              <ChevronDown
                :class="[
                  'h-4 w-4 text-muted-foreground transition-transform duration-200',
                  moreActionsOpen && 'rotate-180',
                ]"
                aria-hidden="true"
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            :side-offset="4"
            class="flex min-w-[170px] flex-col gap-0.5 rounded-lg border border-border bg-popover p-1.5"
            @mouseenter="openMoreActions"
            @mouseleave="closeMoreActions"
            @close-auto-focus="
              (e: Event) => {
                if (moreActionsOpenedByHover) e.preventDefault()
              }
            "
          >
            <DropdownMenuItem
              class="rounded-lg px-3 py-2 text-sm font-medium data-[highlighted]:bg-[#f5f6f7]"
              @select="
                () => {
                  moreActionsOpen = false
                  loadProducts()
                }
              "
            >
              Refresh list
            </DropdownMenuItem>
            <DropdownMenuItem
              class="rounded-lg px-3 py-2 text-sm font-medium data-[highlighted]:bg-[#f5f6f7]"
              @select="
                () => {
                  moreActionsOpen = false
                  toast.info('Export queued', 'Products CSV is being prepared.')
                }
              "
            >
              Export CSV
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
      <template #cell-price="{ row }">
        {{ formatCurrency(row.price) }}
      </template>
      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>
      <template #actions="{ row }">
        <Button variant="ghost" size="icon" :aria-label="`Edit ${row.name}`" @click="openEdit(row)">
          <Pencil class="h-4 w-4" aria-hidden="true" />
        </Button>
      </template>
    </DataTable>

    <Dialog v-model:open="dialogOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ editingId ? 'Edit Product' : 'New Product' }}</DialogTitle>
          <DialogDescription>Configure SKU details and availability.</DialogDescription>
        </DialogHeader>

        <div class="space-y-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField label="SKU" required>
              <template #default="{ id }">
                <Input :id="id" v-model="form.sku" placeholder="PRO-106" />
              </template>
            </FormField>
            <FormField label="Category" required>
              <template #default="{ id }">
                <Input :id="id" v-model="form.category" placeholder="Software" />
              </template>
            </FormField>
          </div>
          <FormField label="Product Name" required>
            <template #default="{ id }">
              <Input :id="id" v-model="form.name" placeholder="Dedicated Support" />
            </template>
          </FormField>
          <div class="grid gap-4 sm:grid-cols-3">
            <FormField label="Price ($)">
              <template #default="{ id }">
                <Input :id="id" v-model="form.price" type="number" />
              </template>
            </FormField>
            <FormField label="Stock">
              <template #default="{ id }">
                <Input :id="id" v-model="form.stock" type="number" />
              </template>
            </FormField>
            <FormField label="Status">
              <template #default="{ id }">
                <Select v-model="form.status">
                  <SelectTrigger :id="id">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="out_of_stock">Out of stock</SelectItem>
                  </SelectContent>
                </Select>
              </template>
            </FormField>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogOpen = false">Cancel</Button>
          <Button shortcut="⌘S" :loading="saving" @click="saveProduct">Save Product</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
