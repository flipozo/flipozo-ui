<script setup lang="ts">
import { computed, ref } from 'vue'
import OrderItems from './OrderItems.vue'
import OrderLabels from './OrderLabels.vue'
import OrderTotals from './OrderTotals.vue'
import ProductPicker from './ProductPicker.vue'
import CustomerPicker from './CustomerPicker.vue'
import { Breadcrumbs } from '@/components/navigation'
import type { BreadcrumbItem } from '@/types/navigation'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import type {
  CommerceCustomer,
  CommerceOrderLineItem,
  CommerceProduct,
  CreateOrderPayload,
} from './types'

withDefaults(
  defineProps<{
    products: CommerceProduct[]
    customers?: CommerceCustomer[]
    currency?: string
    locale?: string
    loading?: boolean
    remoteProducts?: boolean
    remoteCustomers?: boolean
    productsLoading?: boolean
    customersLoading?: boolean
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
  searchProducts: [query: string]
  searchCustomers: [query: string]
}>()

const items = ref<CommerceOrderLineItem[]>([])

const discountAmount = ref(0)

const selectedCustomer = ref<CommerceCustomer | null>(null)

const labels = ref<string[]>([])

const orderItems = computed(() =>
  items.value.map(({ product, quantity }) => ({ ...product, quantity })),
)
function setQuantity(id: string, quantity: number) {
  const row = items.value.find((i) => i.product.id === id)
  if (row) row.quantity = quantity
}

const subtotal = computed(() =>
  items.value.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
)

const total = computed(() => Math.max(0, subtotal.value - Math.max(0, discountAmount.value)))

function addProduct(product: CommerceProduct) {
  const existing = items.value.find((i) => i.product.id === product.id)
  if (existing) {
    existing.quantity += 1
  } else {
    items.value.push({ product, quantity: 1 })
  }
}

function removeProduct(productId: string) {
  items.value = items.value.filter((i) => i.product.id !== productId)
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
            <ProductPicker
              :products="products"
              :currency="currency"
              :locale="locale"
              :remote="remoteProducts"
              :loading="productsLoading"
              @search="emit('searchProducts', $event)"
              @select="addProduct"
            />
            <OrderItems
              :items="orderItems"
              editable
              :currency="currency"
              :locale="locale"
              @remove="removeProduct"
              @quantity="setQuantity"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Payment</CardTitle>
          </CardHeader>
          <CardContent class="pt-5">
            <OrderTotals
              v-model:discount="discountAmount"
              :subtotal="subtotal"
              :total="total"
              :currency="currency"
              :locale="locale"
              editable
            />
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
            <CustomerPicker
              v-model="selectedCustomer"
              :customers="customers"
              :remote="remoteCustomers"
              :loading="customersLoading"
              @search="emit('searchCustomers', $event)"
              @create-customer="emit('createCustomer', $event)"
            />
          </CardContent>
        </Card>

        <OrderLabels v-model="labels" />
      </div>
    </div>
  </div>
</template>
