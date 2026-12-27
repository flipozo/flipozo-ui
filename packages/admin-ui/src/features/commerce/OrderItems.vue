<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { Package, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatCurrency, formatNumber } from '@/lib/formatters'
import type { OrderDetailsItem } from './types'
const props = withDefaults(
  defineProps<{
    items: (OrderDetailsItem & { sku?: string })[]
    editable?: boolean
    currency?: string
    locale?: string
  }>(),
  { currency: 'USD' },
)
const emit = defineEmits<{ quantity: [id: string, quantity: number]; remove: [id: string] }>()
const resolvedLocale = useAdminLocale(() => props.locale)
function fmt(amount: number) {
  return formatCurrency(amount, props.currency, resolvedLocale.value)
}
function changeQuantity(id: string, raw: string | number) {
  const value = Number(raw)
  if (Number.isSafeInteger(value) && value > 0) emit('quantity', id, value)
}
</script>
<template>
  <div
    v-if="items.length"
    class="divide-y divide-border"
    :class="editable && 'rounded-lg border border-border'"
  >
    <div
      v-for="item in items"
      :key="item.id"
      class="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
      :class="editable && 'px-4'"
    >
      <div class="flex min-w-0 flex-1 items-center gap-3">
        <Package
          v-if="!editable"
          class="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <div class="min-w-0">
          <p class="truncate font-medium text-title">{{ item.name }}</p>
          <p v-if="editable" class="text-xs text-muted-foreground">
            {{ item.sku }} · {{ fmt(item.price) }}
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <Input
          v-if="editable"
          :model-value="item.quantity"
          type="number"
          min="1"
          step="1"
          :aria-label="`Quantity for ${item.name}`"
          class="h-8 w-16 text-center"
          @blur="($event.target as HTMLInputElement).value = String(item.quantity)"
          @update:model-value="changeQuantity(item.id, $event)"
        />
        <span v-else class="text-muted-foreground"
          >{{ fmt(item.price) }} × {{ formatNumber(item.quantity, resolvedLocale) }}</span
        >
        <span class="w-20 text-right font-medium text-foreground">{{
          fmt(item.price * item.quantity)
        }}</span>
        <Button
          v-if="editable"
          variant="ghost"
          size="icon"
          :aria-label="`Remove product ${item.name}`"
          @click="emit('remove', item.id)"
          ><Trash2 class="size-4 text-muted-foreground" aria-hidden="true"
        /></Button>
      </div>
    </div>
  </div>
</template>
