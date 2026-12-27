<script setup lang="ts">
import { computed } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import OrderTotals from './OrderTotals.vue'
import type { OrderDetailsData } from './types'
const props = defineProps<{ order: OrderDetailsData; currency: string; locale?: string }>()
const paid = computed(() => {
  const value = props.order.totalPaid
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined
})
const status = computed(() => {
  const explicit = props.order.paymentStatus?.trim()
  if (explicit) return explicit
  if (paid.value === undefined) return 'Unknown'
  if (paid.value === 0) return 'Unpaid'
  if (!Number.isFinite(props.order.total) || props.order.total < 0) return 'Unknown'
  return paid.value < props.order.total ? 'Partially paid' : 'Paid'
})
const variant = computed(() => {
  if (props.order.paymentStatus?.trim() && props.order.paymentStatusVariant)
    return props.order.paymentStatusVariant
  switch (status.value.toLowerCase()) {
    case 'paid':
      return 'success'
    case 'unpaid':
    case 'partially paid':
      return 'warning'
    default:
      return 'outline'
  }
})
</script>
<template>
  <Card>
    <CardHeader class="flex flex-row items-center gap-2 border-b border-border/70 pb-3.5">
      <CardTitle class="text-base">Payment</CardTitle>
      <Badge :variant="variant">{{ status }}</Badge>
    </CardHeader>
    <CardContent class="pt-5">
      <OrderTotals
        :subtotal="order.subtotal"
        :total="order.total"
        :shipping="order.shipping"
        :paid="paid"
        :item-count="order.items.length"
        :discount="order.discount"
        :currency="currency"
        :locale="locale"
      />
    </CardContent>
  </Card>
</template>
