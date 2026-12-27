<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { ref, computed, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search } from '@lucide/vue'
import type { CommerceProduct } from './types'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatCurrency } from '@/lib/formatters'
const props = withDefaults(
  defineProps<{
    products: CommerceProduct[]
    remote?: boolean
    loading?: boolean
    currency?: string
    locale?: string
  }>(),
  { currency: 'USD' },
)
const emit = defineEmits<{ select: [product: CommerceProduct]; search: [query: string] }>()
const productQuery = ref('')
const browseOpen = ref(false)
watch(productQuery, (query) => emit('search', query))
const filteredProducts = computed(() => {
  if (props.remote) return props.products
  const q = productQuery.value.trim().toLowerCase()
  if (!q) return props.products
  return props.products.filter(
    (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
  )
})
const resolvedLocale = useAdminLocale(() => props.locale)
function fmt(amount: number) {
  return formatCurrency(amount, props.currency, resolvedLocale.value)
}
function addProduct(product: CommerceProduct) {
  emit('select', product)
  browseOpen.value = false
  productQuery.value = ''
}
</script>
<template>
  <div class="flex items-center gap-2 rounded-lg border border-input bg-card pl-3 pr-1.5">
    <Search class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      v-model="productQuery"
      type="text"
      placeholder="Search products..."
      class="h-10 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
      aria-label="Search products"
      @input="browseOpen = true"
      @click="browseOpen = true"
      @keydown.enter.prevent="browseOpen = true"
    />
    <Button variant="outline" size="sm" @click="browseOpen = true">Browse</Button>
  </div>
  <Dialog v-model:open="browseOpen">
    <DialogContent class="max-w-xl">
      <DialogHeader>
        <DialogTitle>Browse Products</DialogTitle>
      </DialogHeader>
      <div class="relative">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          v-model="productQuery"
          aria-label="Product name or SKU"
          placeholder="Search by name or SKU..."
          class="pl-9"
        />
      </div>
      <div class="max-h-72 divide-y divide-border overflow-y-auto rounded-lg border border-border">
        <button
          v-for="prod in loading ? [] : filteredProducts"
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
        <p v-if="loading" role="status" class="p-4">Loading products…</p>
        <p
          v-else-if="filteredProducts.length === 0"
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
</template>
