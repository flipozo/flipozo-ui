<script setup lang="ts">
import { computed, ref } from 'vue'
import { Pencil, Plus, Search, Trash2, X } from '@lucide/vue'
import { Breadcrumbs } from '@/components/navigation'
import type { BreadcrumbItem } from '@/types/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { formatCurrency } from '@/lib/formatters'
import type {
  CommerceCustomer,
  CommerceOrderLineItem,
  CommerceProduct,
  CreateOrderPayload,
} from './types'

const props = withDefaults(
  defineProps<{
    products: CommerceProduct[]
    customers?: CommerceCustomer[]
    currency?: string
    loading?: boolean
    breadcrumbs?: BreadcrumbItem[]
    submitLabel?: string
    cancelLabel?: string
  }>(),
  {
    customers: () => [],
    currency: 'USD',
    loading: false,
    breadcrumbs: () => [{ label: 'Orders', href: '/orders' }, { label: 'Create Order' }],
    submitLabel: 'Create Order',
    cancelLabel: 'Cancel',
  },
)

const emit = defineEmits<{
  submit: [payload: CreateOrderPayload]
  cancel: []
  createCustomer: [query: string]
}>()

const productQuery = ref('')
const browseOpen = ref(false)
const items = ref<CommerceOrderLineItem[]>([])

const editingDiscount = ref(false)
const discountAmount = ref(0)

const customerQuery = ref('')
const selectedCustomer = ref<CommerceCustomer | null>(null)

const editingLabels = ref(false)
const labelInput = ref('')
const labels = ref<string[]>([])

const filteredProducts = computed(() => {
  const q = productQuery.value.trim().toLowerCase()
  if (!q) return props.products
  return props.products.filter(
    (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
  )
})

const filteredCustomers = computed(() => {
  const q = customerQuery.value.trim().toLowerCase()
  if (!q) return []
  return props.customers.filter(
    (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
  )
})

const subtotal = computed(() =>
  items.value.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
)

const total = computed(() => Math.max(0, subtotal.value - Math.max(0, discountAmount.value)))

function fmt(amount: number) {
  return formatCurrency(amount, props.currency)
}

function addProduct(product: CommerceProduct) {
  const existing = items.value.find((i) => i.product.id === product.id)
  if (existing) {
    existing.quantity += 1
  } else {
    items.value.push({ product, quantity: 1 })
  }
  browseOpen.value = false
  productQuery.value = ''
}

function removeProduct(productId: string) {
  items.value = items.value.filter((i) => i.product.id !== productId)
}

function selectCustomer(customer: CommerceCustomer) {
  selectedCustomer.value = customer
  customerQuery.value = ''
}

function addLabel() {
  const val = labelInput.value.trim()
  if (val && !labels.value.includes(val)) {
    labels.value.push(val)
  }
  labelInput.value = ''
}

function removeLabel(label: string) {
  labels.value = labels.value.filter((l) => l !== label)
}

function handleCreateOrder() {
  emit('submit', {
    items: items.value.map((i) => ({ product: i.product, quantity: i.quantity })),
    subtotal: subtotal.value,
    discountAmount: Math.max(0, discountAmount.value),
    total: total.value,
    customer: selectedCustomer.value,
    labels: [...labels.value],
  })
}
</script>

<template>
  <div class="space-y-5">
    <!-- Top Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="sr-only">{{ submitLabel }}</h1>
      <Breadcrumbs :items="breadcrumbs" />
      <div class="flex items-center gap-2">
        <Button variant="outline" @click="emit('cancel')">{{ cancelLabel }}</Button>
        <Button shortcut="⌘S" :loading="loading" @click="handleCreateOrder">
          {{ submitLabel }}
        </Button>
      </div>
    </div>

    <!-- 2-Column Layout -->
    <div class="grid gap-5 lg:grid-cols-3">
      <!-- Left Column (Products + Payment) -->
      <div class="space-y-5 lg:col-span-2">
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Products</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <div class="flex items-center gap-2 rounded-lg border border-input bg-card pl-3 pr-1.5">
              <Search class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                v-model="productQuery"
                type="text"
                placeholder="Search products..."
                class="h-10 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                @focus="browseOpen = true"
              />
              <Button variant="outline" size="sm" @click="browseOpen = true">Browse</Button>
            </div>

            <div
              v-if="items.length > 0"
              class="divide-y divide-border rounded-lg border border-border"
            >
              <div
                v-for="item in items"
                :key="item.product.id"
                class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div class="min-w-0 flex-1">
                  <p class="truncate font-medium text-title">{{ item.product.name }}</p>
                  <p class="text-xs text-muted-foreground">
                    {{ item.product.sku }} · {{ fmt(item.product.price) }}
                  </p>
                </div>
                <div class="flex items-center gap-3">
                  <Input
                    v-model.number="item.quantity"
                    type="number"
                    class="h-8 w-16 text-center"
                  />
                  <span class="w-20 text-right font-medium text-foreground">
                    {{ fmt(item.product.price * item.quantity) }}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove product"
                    @click="removeProduct(item.product.id)"
                  >
                    <Trash2 class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Payment</CardTitle>
          </CardHeader>
          <CardContent class="pt-5">
            <div class="space-y-3 rounded-lg border border-border p-4 text-sm">
              <div class="flex items-center justify-between">
                <span class="text-foreground">Subtotal</span>
                <span class="text-foreground">{{ fmt(subtotal) }}</span>
              </div>

              <div class="flex items-center justify-between gap-4">
                <button
                  type="button"
                  class="text-left text-foreground hover:text-primary cursor-pointer"
                  @click="editingDiscount = !editingDiscount"
                >
                  Add Discount
                </button>
                <div v-if="editingDiscount" class="w-28">
                  <Input v-model.number="discountAmount" type="number" class="h-8 text-right" />
                </div>
                <span v-else class="text-muted-foreground">—</span>
                <span class="text-foreground">- {{ fmt(discountAmount) }}</span>
              </div>

              <div
                class="flex items-center justify-between border-t border-border pt-3 text-base font-semibold text-title"
              >
                <span>Total</span>
                <span>{{ fmt(total) }}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Right Column (Customer + Labels) -->
      <div class="space-y-5">
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Customer Information</CardTitle>
          </CardHeader>
          <CardContent class="space-y-3 pt-5">
            <div class="relative">
              <Search
                class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                v-model="customerQuery"
                placeholder="Search or create a customer"
                class="pl-9"
              />
            </div>

            <div
              v-if="customerQuery.trim().length > 0"
              class="divide-y divide-border rounded-lg border border-border bg-card"
            >
              <button
                v-for="cust in filteredCustomers"
                :key="cust.id"
                type="button"
                class="flex w-full flex-col px-3 py-2 text-left text-sm hover:bg-muted cursor-pointer"
                @click="selectCustomer(cust)"
              >
                <span class="font-medium text-title">{{ cust.name }}</span>
                <span class="text-xs text-muted-foreground">{{ cust.email }}</span>
              </button>
              <button
                type="button"
                class="flex w-full items-center gap-1.5 px-3 py-2 text-left text-sm font-medium text-primary hover:bg-muted cursor-pointer"
                @click="emit('createCustomer', customerQuery.trim())"
              >
                <Plus class="h-3.5 w-3.5" aria-hidden="true" />
                Create "{{ customerQuery.trim() }}"
              </button>
            </div>

            <div
              v-if="selectedCustomer"
              class="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
            >
              <div class="min-w-0">
                <p class="truncate font-medium text-title">{{ selectedCustomer.name }}</p>
                <p class="truncate text-xs text-muted-foreground">{{ selectedCustomer.email }}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Clear customer"
                @click="selectedCustomer = null"
              >
                <X class="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            class="flex flex-row items-center justify-between border-b border-border/70 pb-3.5"
          >
            <CardTitle class="text-base">Labels</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              class="h-7 w-7"
              aria-label="Edit labels"
              @click="editingLabels = !editingLabels"
            >
              <Pencil class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent class="space-y-3 pt-5">
            <div v-if="editingLabels" class="flex items-center gap-2">
              <Input
                v-model="labelInput"
                placeholder="Add label..."
                class="h-9"
                @keyup.enter="addLabel"
              />
              <Button variant="outline" size="icon" aria-label="Add label" @click="addLabel">
                <Plus class="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <div
              class="min-h-[38px] flex flex-wrap items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5"
            >
              <Badge v-for="lbl in labels" :key="lbl" variant="info" class="gap-1">
                {{ lbl }}
                <button
                  type="button"
                  class="hover:text-destructive cursor-pointer"
                  @click="removeLabel(lbl)"
                >
                  <X class="h-3 w-3" aria-hidden="true" />
                </button>
              </Badge>
              <span v-if="labels.length === 0" class="text-xs text-muted-foreground"
                >No labels</span
              >
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <!-- Product Browse Dialog -->
    <Dialog v-model:open="browseOpen">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>Browse Products</DialogTitle>
        </DialogHeader>
        <div class="relative">
          <Search
            class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input v-model="productQuery" placeholder="Search by name or SKU..." class="pl-9" />
        </div>
        <div
          class="max-h-72 divide-y divide-border overflow-y-auto rounded-lg border border-border"
        >
          <button
            v-for="prod in filteredProducts"
            :key="prod.id"
            type="button"
            class="flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-muted cursor-pointer"
            @click="addProduct(prod)"
          >
            <div>
              <p class="font-medium text-title">{{ prod.name }}</p>
              <p class="text-xs text-muted-foreground">
                {{ prod.sku }}<template v-if="prod.category"> · {{ prod.category }}</template>
              </p>
            </div>
            <span class="font-medium text-foreground">{{ fmt(prod.price) }}</span>
          </button>
          <p
            v-if="filteredProducts.length === 0"
            class="px-4 py-6 text-center text-sm text-muted-foreground"
          >
            No matching products.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="browseOpen = false">Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
