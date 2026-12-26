<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Plus, X } from '@lucide/vue'
import type { CommerceCustomer } from './types'
const props = withDefaults(
  defineProps<{ customers?: CommerceCustomer[]; remote?: boolean; loading?: boolean }>(),
  { customers: () => [] },
)
const selectedCustomer = defineModel<CommerceCustomer | null>({ default: null })
const emit = defineEmits<{ search: [query: string]; createCustomer: [query: string] }>()
const customerQuery = ref('')
watch(customerQuery, (query) => emit('search', query))
const filteredCustomers = computed(() => {
  if (props.remote) return props.customers
  const q = customerQuery.value.trim().toLowerCase()
  if (!q) return []
  return props.customers.filter(
    (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
  )
})
function selectCustomer(customer: CommerceCustomer) {
  selectedCustomer.value = customer
  customerQuery.value = ''
}
</script>
<template>
  <div class="relative">
    <Search
      class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      aria-hidden="true"
    />
    <Input
      v-model="customerQuery"
      aria-label="Search customers"
      placeholder="Search or create a customer"
      class="pl-9"
    />
  </div>

  <div
    v-if="customerQuery.trim().length > 0"
    class="divide-y divide-border rounded-lg border border-border bg-card"
  >
    <p v-if="loading" role="status" class="p-3">Loading customers…</p>
    <button
      v-for="cust in loading ? [] : filteredCustomers"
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
      :disabled="loading"
      @click="emit('createCustomer', customerQuery.trim())"
    >
      <Plus class="size-3.5" aria-hidden="true" />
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
      <X class="size-4" aria-hidden="true" />
    </Button>
  </div>
</template>
