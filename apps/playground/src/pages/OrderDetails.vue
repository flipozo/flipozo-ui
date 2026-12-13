<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Check, Copy, MoreVertical, Package, Pencil } from '@lucide/vue'
import {
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  StatusBadge,
  Textarea,
  useToast,
  formatCurrency,
} from '@flipozo/admin-ui'
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '@/mocks/data'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const order = computed(
  () => INITIAL_ORDERS.find((o) => o.id === String(route.params.id)) ?? INITIAL_ORDERS[0]!,
)

const lineItems = computed(() =>
  INITIAL_PRODUCTS.slice(0, Math.min(order.value.itemsCount, 3)).map((p, idx) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    quantity: idx === 0 ? 1 : 1,
  })),
)

const subtotal = computed(() => lineItems.value.reduce((s, i) => s + i.price * i.quantity, 0))
const shipping = 0
const licenseKey = computed(() => `WPA-${order.value.orderNumber}-7F9C42D1B8`)

const editingNotes = ref(false)
const notes = ref('')
const editingLabels = ref(false)
const labelInput = ref('')
const labels = ref<string[]>([])

async function copyText(text: string, message: string) {
  await navigator.clipboard.writeText(text)
  toast.success(message)
}

function addLabel() {
  const val = labelInput.value.trim()
  if (val && !labels.value.includes(val)) {
    labels.value.push(val)
  }
  labelInput.value = ''
}

const activities = computed(() => [
  {
    id: 'act-1',
    time: `${order.value.createdAt} 12:21 pm`,
    title: 'Order Created',
    actor: 'Admin',
    detail: 'Order created successfully.',
  },
  {
    id: 'act-2',
    time: `${order.value.createdAt} 12:22 pm`,
    title: 'Order status updated',
    actor: 'System',
    detail: `Status changed to ${order.value.status}.`,
  },
])
</script>

<template>
  <div class="space-y-5">
    <!-- Top Header -->
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="sr-only">Order {{ order.orderNumber }}</h1>
          <Breadcrumbs
            :items="[{ label: 'Orders', href: '/orders' }, { label: `#${order.orderNumber}` }]"
          />
          <StatusBadge :status="order.status" />
        </div>
        <p class="text-xs text-muted-foreground">
          {{ order.createdAt }} 12:21 pm · {{ order.orderNumber }} · Payment
        </p>
      </div>

      <div class="flex items-center gap-2">
        <Button variant="outline" @click="router.push('/orders/create')">Edit</Button>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="outline">More Action</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem @select="toast.info('Invoice downloaded (demo)')"
              >Download Invoice</DropdownMenuItem
            >
            <DropdownMenuItem @select="toast.info('Receipt resent (demo)')"
              >Resend Receipt</DropdownMenuItem
            >
            <DropdownMenuItem
              class="text-destructive"
              @select="toast.info('Order refund opened (demo)')"
            >
              Issue Refund
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
            <div
              v-for="item in lineItems"
              :key="item.id"
              class="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted/50 text-muted-foreground"
                >
                  <Package class="h-4 w-4" aria-hidden="true" />
                </div>
                <span class="truncate font-medium text-foreground">{{ item.name }}</span>
              </div>
              <div class="flex shrink-0 items-center gap-6 text-right">
                <span class="text-muted-foreground"
                  >{{ formatCurrency(item.price) }} × {{ item.quantity }}</span
                >
                <span class="w-20 font-medium text-foreground">{{
                  formatCurrency(item.price * item.quantity)
                }}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- Payment -->
        <Card>
          <CardHeader class="flex flex-row items-center gap-2 border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Payment</CardTitle>
            <Badge variant="success">Paid</Badge>
          </CardHeader>
          <CardContent class="pt-5">
            <div class="space-y-2.5 rounded-lg border border-border p-4 text-sm">
              <div class="flex items-center justify-between">
                <span class="text-foreground">Subtotal</span>
                <span class="text-muted-foreground">{{ lineItems.length }} item(s)</span>
                <span class="font-medium text-foreground">{{ formatCurrency(subtotal) }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-foreground">Shipping</span>
                <span class="font-medium text-foreground">{{ formatCurrency(shipping) }}</span>
              </div>
              <div
                class="flex items-center justify-between border-t border-border pt-2.5 font-semibold text-title"
              >
                <span>Total</span>
                <span>{{ formatCurrency(order.total) }}</span>
              </div>
              <div
                class="flex items-center justify-between border-t border-border pt-2.5 text-muted-foreground"
              >
                <span>Total Paid</span>
                <span>{{ formatCurrency(order.total) }}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- Transaction Details -->
        <Card>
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
              <tbody>
                <tr>
                  <td class="py-3">
                    <p class="text-xs text-muted-foreground">#9</p>
                    <p class="text-foreground">{{ order.createdAt }} 12:21 pm</p>
                  </td>
                  <td class="py-3 text-muted-foreground">--</td>
                  <td class="py-3 text-foreground">Card</td>
                  <td class="py-3 font-medium text-foreground">
                    {{ formatCurrency(order.total) }}
                  </td>
                  <td class="py-3 text-right">
                    <Badge variant="success">Succeeded</Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>

        <!-- Licenses -->
        <Card>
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
              <tbody>
                <tr>
                  <td class="py-3">
                    <div class="mb-1">
                      <Badge variant="success">Active</Badge>
                    </div>
                    <div class="flex items-center gap-1.5 text-xs text-foreground">
                      <span>{{ licenseKey }}</span>
                      <button
                        type="button"
                        class="text-muted-foreground hover:text-foreground cursor-pointer"
                        aria-label="Copy license key"
                        @click="copyText(licenseKey, 'License key copied')"
                      >
                        <Copy class="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                  <td class="py-3 text-foreground">{{ lineItems[0]?.name }}</td>
                  <td class="py-3 text-right text-foreground">0 / Unlimited</td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>

        <!-- Activity Timeline -->
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Activity</CardTitle>
          </CardHeader>
          <CardContent class="pt-5">
            <ol class="relative space-y-5 border-l border-dashed border-border pl-6">
              <li v-for="act in activities" :key="act.id" class="relative">
                <span
                  class="absolute -left-[33px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-success text-white"
                >
                  <Check class="h-2.5 w-2.5" aria-hidden="true" />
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
            <MoreVertical class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent class="space-y-4 pt-5 text-sm">
            <div class="flex items-center gap-3">
              <Avatar :name="order.customer" size="md" />
              <div class="min-w-0">
                <p class="truncate font-semibold text-title">{{ order.customer }}</p>
                <p class="text-xs text-muted-foreground">
                  2 Orders · {{ formatCurrency(order.total * 2) }} LTV
                </p>
              </div>
            </div>

            <div class="flex items-center justify-between border-t border-border pt-3">
              <span class="truncate text-foreground">{{ order.email }}</span>
              <button
                type="button"
                class="text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Copy email"
                @click="copyText(order.email, 'Email copied')"
              >
                <Copy class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div class="space-y-1 border-t border-border pt-3">
              <p class="font-semibold text-title">Shipping Address</p>
              <p class="text-muted-foreground">{{ order.customer }}</p>
              <p class="text-muted-foreground">Shailendra Nagar, Raipur, CG 492001, India</p>
            </div>

            <div class="space-y-1 border-t border-border pt-3">
              <p class="font-semibold text-title">Billing Address</p>
              <p class="text-muted-foreground">{{ order.customer }}</p>
              <p class="text-muted-foreground">Shailendra Nagar, Raipur, CG 492001, India</p>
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
              class="h-7 w-7"
              aria-label="Edit notes"
              @click="editingNotes = !editingNotes"
            >
              <Pencil class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent class="pt-5 text-sm">
            <Textarea
              v-if="editingNotes"
              v-model="notes"
              :rows="3"
              placeholder="Add internal note..."
            />
            <p v-else class="text-muted-foreground">{{ notes || 'No notes' }}</p>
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
          <CardContent class="space-y-2.5 pt-5">
            <Input
              v-if="editingLabels"
              v-model="labelInput"
              placeholder="Press Enter to add..."
              class="h-9"
              @keyup.enter="addLabel"
            />
            <div
              class="min-h-[36px] flex flex-wrap items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5"
            >
              <Badge v-for="lbl in labels" :key="lbl" variant="info">{{ lbl }}</Badge>
              <span v-if="labels.length === 0" class="text-xs text-muted-foreground"
                >No labels</span
              >
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">UTM Details</CardTitle>
          </CardHeader>
          <CardContent class="pt-5 text-sm">
            <div class="flex items-center justify-between">
              <span class="text-muted-foreground">UTM Campaign</span>
              <span class="text-foreground">--</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
