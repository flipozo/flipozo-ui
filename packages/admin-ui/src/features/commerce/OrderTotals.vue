<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { ref } from 'vue'
import { Input } from '@/components/ui/input'
import { formatCurrency, formatNumber } from '@/lib/formatters'
const props = withDefaults(
  defineProps<{
    subtotal: number
    total: number
    shipping?: number
    paid?: number
    itemCount?: number
    currency?: string
    locale?: string
    editable?: boolean
  }>(),
  { currency: 'USD' },
)
const discountAmount = defineModel<number>('discount', { default: 0 })
const editingDiscount = ref(false)
const resolvedLocale = useAdminLocale(() => props.locale)
function fmt(amount: number) {
  return formatCurrency(amount, props.currency, resolvedLocale.value)
}
</script>
<template>
  <div class="space-y-3 rounded-lg border border-border p-4 text-sm">
    <div class="flex items-center justify-between">
      <span>Subtotal</span
      ><span v-if="itemCount !== undefined" class="text-muted-foreground"
        >{{ formatNumber(itemCount, resolvedLocale) }} item(s)</span
      ><span>{{ fmt(subtotal) }}</span>
    </div>
    <div v-if="editable || discountAmount" class="flex items-center justify-between gap-4">
      <button
        v-if="editable"
        type="button"
        class="cursor-pointer text-left hover:text-primary"
        @click="editingDiscount = !editingDiscount"
      >
        Add Discount
      </button>
      <span v-else>Discount</span>
      <Input
        v-if="editable && editingDiscount"
        type="number"
        min="0"
        aria-label="Discount amount"
        class="h-8 w-28 text-right"
        :model-value="discountAmount"
        @update:model-value="discountAmount = Math.max(0, Number($event) || 0)"
      />
      <span>- {{ fmt(discountAmount) }}</span>
    </div>
    <div v-if="shipping !== undefined" class="flex items-center justify-between">
      <span>Shipping</span><span>{{ fmt(shipping) }}</span>
    </div>
    <div
      class="flex items-center justify-between border-t border-border pt-3 font-semibold text-title"
    >
      <span>Total</span><span>{{ fmt(total) }}</span>
    </div>
    <div
      v-if="paid !== undefined"
      class="flex items-center justify-between border-t border-border pt-2.5 text-muted-foreground"
    >
      <span>Total Paid</span><span>{{ fmt(paid) }}</span>
    </div>
  </div>
</template>
