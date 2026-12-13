<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { OrderDetailsView, useToast, type OrderDetailsData } from '@flipozo/admin-ui'
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '@/mocks/data'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const order = computed(
  () => INITIAL_ORDERS.find((o) => o.id === String(route.params.id)) ?? INITIAL_ORDERS[0]!,
)

const orderData = computed<OrderDetailsData>(() => {
  const items = INITIAL_PRODUCTS.slice(0, Math.min(order.value.itemsCount, 3)).map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    quantity: 1,
  }))
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  return {
    id: order.value.id,
    orderNumber: order.value.orderNumber,
    status: order.value.status,
    paymentStatus: 'Paid',
    paymentStatusVariant: 'success',
    createdAt: order.value.createdAt,
    meta: `${order.value.createdAt} 12:21 pm · ${order.value.orderNumber} · Payment`,
    subtotal,
    shipping: 0,
    total: order.value.total,
    totalPaid: order.value.total,
    items,
    customer: {
      name: order.value.customer,
      email: order.value.email,
      ordersCount: 2,
      lifetimeValue: order.value.total * 2,
      shippingAddress: 'Shailendra Nagar, Raipur, CG 492001, India',
      billingAddress: 'Shailendra Nagar, Raipur, CG 492001, India',
    },
    transactions: [
      {
        id: '#9',
        date: `${order.value.createdAt} 12:21 pm`,
        paymentMethod: 'Card',
        total: order.value.total,
        status: 'Succeeded',
        statusVariant: 'success',
      },
    ],
    licenses: [
      {
        id: 'lic-1',
        key: `WPA-${order.value.orderNumber}-7F9C42D1B8`,
        product: items[0]?.name ?? '',
        activations: '0 / Unlimited',
        status: 'Active',
        statusVariant: 'success',
      },
    ],
    activities: [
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
    ],
  }
})
</script>

<template>
  <OrderDetailsView
    :order="orderData"
    currency="USD"
    @edit="router.push('/orders/create')"
    @download-invoice="toast.info('Invoice downloaded (demo)')"
    @resend-receipt="toast.info('Receipt resent (demo)')"
    @refund="toast.info('Order refund opened (demo)')"
    @copy="(_value, label) => toast.success(label)"
  />
</template>
