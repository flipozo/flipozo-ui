<script setup lang="ts">
import { Check, Copy, MoreVertical, Pencil } from '@lucide/vue'
import { ref, watch } from 'vue'
import { StatusBadge } from '@/components/admin'
import { Breadcrumbs } from '@/components/navigation'
import type { BreadcrumbItem } from '@/types/navigation'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import OrderItems from './OrderItems.vue'
import OrderLabels from './OrderLabels.vue'
import OrderTotals from './OrderTotals.vue'
import { ActionMenu } from '@/components/ui/dropdown'
import { Textarea } from '@/components/ui/textarea'
import { formatCurrency } from '@/lib/formatters'
import type { OrderDetailsData } from './types'

const props = withDefaults(
  defineProps<{
    order: OrderDetailsData
    currency?: string
    breadcrumbs?: BreadcrumbItem[]
  }>(),
  {
    currency: 'USD',
  },
)

const emit = defineEmits<{
  edit: []
  downloadInvoice: []
  resendReceipt: []
  refund: []
  copy: [value: string, label: string]
  'update:notes': [value: string]
  'update:labels': [value: string[]]
}>()

const editingNotes = ref(false)
const notesDraft = ref(props.order.notes ?? '')

const labelsDraft = ref<string[]>([...(props.order.labels ?? [])])

watch(
  () => props.order.notes,
  (val) => {
    notesDraft.value = val ?? ''
  },
)

watch(
  () => props.order.labels,
  (val) => {
    labelsDraft.value = [...(val ?? [])]
  },
)

function fmt(amount: number) {
  return formatCurrency(amount, props.currency)
}

async function copyText(text: string, label: string) {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(text)
  }
  emit('copy', text, label)
}

function toggleNotes() {
  if (editingNotes.value) {
    emit('update:notes', notesDraft.value)
  }
  editingNotes.value = !editingNotes.value
}

function updateLabels(next: string[]) {
  labelsDraft.value = next
  emit('update:labels', next)
}
</script>
<template>
  <div class="space-y-5">
    <!-- Top Header -->
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="sr-only">Order {{ order.orderNumber }}</h1>
          <Breadcrumbs
            :items="
              breadcrumbs ?? [
                { label: 'Orders', href: '/orders' },
                { label: `#${order.orderNumber}` },
              ]
            "
          />
          <StatusBadge :status="order.status" />
        </div>
        <p class="text-xs text-muted-foreground">
          {{ order.meta || `${order.createdAt} · ${order.orderNumber}` }}
        </p>
      </div>

      <div class="flex items-center gap-2">
        <Button variant="outline" @click="emit('edit')">Edit</Button>
        <ActionMenu
          variant="outline"
          label="More Action"
          :items="[
            { label: 'Download Invoice', onSelect: () => emit('downloadInvoice') },
            { label: 'Resend Receipt', onSelect: () => emit('resendReceipt') },
            { label: 'Issue Refund', destructive: true, onSelect: () => emit('refund') },
          ]"
        />
      </div>
    </div>

    <!-- 2-Column Layout -->
    <div class="grid gap-5 lg:grid-cols-3">
      <!-- Left Main Column -->
      <div class="space-y-5 lg:col-span-2">
        <!-- Order items -->
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Order items</CardTitle>
          </CardHeader>
          <CardContent class="divide-y divide-border pt-2">
            <OrderItems :items="order.items" :currency="currency" />
          </CardContent>
        </Card>

        <!-- Payment -->
        <Card>
          <CardHeader class="flex flex-row items-center gap-2 border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Payment</CardTitle>
            <Badge :variant="order.paymentStatusVariant ?? 'success'">
              {{ order.paymentStatus ?? 'Paid' }}
            </Badge>
          </CardHeader>
          <CardContent class="pt-5">
            <OrderTotals
              :subtotal="order.subtotal"
              :total="order.total"
              :shipping="order.shipping"
              :paid="order.totalPaid ?? order.total"
              :item-count="order.items.length"
              :discount="order.discount"
              :currency="currency"
            />
          </CardContent>
        </Card>

        <!-- Transaction Details -->
        <Card v-if="order.transactions && order.transactions.length > 0">
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Transaction Details</CardTitle>
          </CardHeader>
          <CardContent class="overflow-x-auto pt-3">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-border text-xs font-semibold text-muted-foreground">
                  <th class="pb-2.5"># Date</th>
                  <th class="pb-2.5">Gateway ID</th>
                  <th class="pb-2.5">Payment Method</th>
                  <th class="pb-2.5">Total</th>
                  <th class="pb-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border/60">
                <tr v-for="tx in order.transactions" :key="tx.id">
                  <td class="py-3">
                    <p class="text-xs text-muted-foreground">{{ tx.id }}</p>
                    <p class="text-foreground">{{ tx.date }}</p>
                  </td>
                  <td class="py-3 text-muted-foreground">{{ tx.gatewayId || '--' }}</td>
                  <td class="py-3 text-foreground">{{ tx.paymentMethod }}</td>
                  <td class="py-3 font-medium text-foreground">{{ fmt(tx.total) }}</td>
                  <td class="py-3 text-right">
                    <Badge :variant="tx.statusVariant ?? 'success'">{{ tx.status }}</Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>

        <!-- Licenses -->
        <Card v-if="order.licenses && order.licenses.length > 0">
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Licenses</CardTitle>
          </CardHeader>
          <CardContent class="overflow-x-auto pt-3">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-border text-xs font-semibold text-muted-foreground">
                  <th class="pb-2.5">License Key</th>
                  <th class="pb-2.5">Product</th>
                  <th class="pb-2.5 text-right">Activations</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border/60">
                <tr v-for="lic in order.licenses" :key="lic.id">
                  <td class="py-3">
                    <div class="mb-1">
                      <Badge :variant="lic.statusVariant ?? 'success'">{{ lic.status }}</Badge>
                    </div>
                    <div class="flex items-center gap-1.5 text-xs text-foreground">
                      <span>{{ lic.key }}</span>
                      <button
                        type="button"
                        class="text-muted-foreground hover:text-foreground cursor-pointer"
                        aria-label="Copy license key"
                        @click="copyText(lic.key, 'License key copied')"
                      >
                        <Copy class="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                  <td class="py-3 text-foreground">{{ lic.product }}</td>
                  <td class="py-3 text-right text-foreground">{{ lic.activations }}</td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>

        <!-- Activity Timeline -->
        <Card v-if="order.activities && order.activities.length > 0">
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Activity</CardTitle>
          </CardHeader>
          <CardContent class="pt-5">
            <ol class="relative space-y-5 border-l border-dashed border-border pl-6">
              <li v-for="act in order.activities" :key="act.id" class="relative">
                <span
                  class="absolute -left-[33px] top-0.5 flex size-4 items-center justify-center rounded-full bg-success text-white"
                >
                  <Check class="size-2.5" aria-hidden="true" />
                </span>
                <p class="text-xs text-muted-foreground">{{ act.time }}</p>
                <div class="mt-0.5 flex items-center gap-2">
                  <span class="text-sm font-medium text-title">{{ act.title }}</span>
                  <Badge variant="info">{{ act.actor }}</Badge>
                </div>
                <p class="mt-0.5 text-sm text-muted-foreground">{{ act.detail }}</p>
              </li>
            </ol>
          </CardContent>
        </Card>
      </div>

      <!-- Right Sidebar Column -->
      <div class="space-y-5">
        <Card>
          <CardHeader
            class="flex flex-row items-center justify-between border-b border-border/70 pb-3.5"
          >
            <CardTitle class="text-base">Customer Information</CardTitle>
            <MoreVertical class="size-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent class="space-y-4 pt-5 text-sm">
            <div class="flex items-center gap-3">
              <Avatar :name="order.customer.name" size="md" />
              <div class="min-w-0">
                <p class="truncate font-semibold text-title">{{ order.customer.name }}</p>
                <p
                  v-if="order.customer.ordersCount !== undefined"
                  class="text-xs text-muted-foreground"
                >
                  {{ order.customer.ordersCount }} Orders
                  <template v-if="order.customer.lifetimeValue !== undefined">
                    · {{ fmt(order.customer.lifetimeValue) }} LTV
                  </template>
                </p>
              </div>
            </div>

            <div class="flex items-center justify-between border-t border-border pt-3">
              <span class="truncate text-foreground">{{ order.customer.email }}</span>
              <button
                type="button"
                class="text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Copy email"
                @click="copyText(order.customer.email, 'Email copied')"
              >
                <Copy class="size-3.5" aria-hidden="true" />
              </button>
            </div>

            <div
              v-if="order.customer.shippingAddress"
              class="space-y-1 border-t border-border pt-3"
            >
              <p class="font-semibold text-title">Shipping Address</p>
              <p class="text-muted-foreground">{{ order.customer.name }}</p>
              <p class="text-muted-foreground">{{ order.customer.shippingAddress }}</p>
            </div>

            <div v-if="order.customer.billingAddress" class="space-y-1 border-t border-border pt-3">
              <p class="font-semibold text-title">Billing Address</p>
              <p class="text-muted-foreground">{{ order.customer.name }}</p>
              <p class="text-muted-foreground">{{ order.customer.billingAddress }}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            class="flex flex-row items-center justify-between border-b border-border/70 pb-3.5"
          >
            <CardTitle class="text-base">Notes</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              class="size-7"
              aria-label="Edit notes"
              @click="toggleNotes"
            >
              <Pencil class="size-3.5 text-muted-foreground" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent class="pt-5 text-sm">
            <Textarea
              v-if="editingNotes"
              v-model="notesDraft"
              :rows="3"
              placeholder="Add internal note..."
            />
            <p v-else class="text-muted-foreground">{{ notesDraft || 'No notes' }}</p>
          </CardContent>
        </Card>

        <OrderLabels :model-value="labelsDraft" @update:model-value="updateLabels" />

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">UTM Details</CardTitle>
          </CardHeader>
          <CardContent class="pt-5 text-sm">
            <div class="flex items-center justify-between">
              <span class="text-muted-foreground">UTM Campaign</span>
              <span class="text-foreground">{{ order.utmCampaign || '--' }}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
