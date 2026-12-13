<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { CreateOrderView, useToast, type CreateOrderPayload } from '@flipozo/admin-ui'
import { INITIAL_PRODUCTS, INITIAL_USERS } from '@/mocks/data'

const router = useRouter()
const toast = useToast()
const saving = ref(false)

function handleSubmit(payload: CreateOrderPayload) {
  saving.value = true
  setTimeout(() => {
    saving.value = false
    toast.success(`Order created (${payload.items.length} item(s), demo)`)
    router.push('/orders/ord-1001')
  }, 500)
}
</script>

<template>
  <CreateOrderView
    :products="INITIAL_PRODUCTS"
    :customers="INITIAL_USERS"
    currency="USD"
    :loading="saving"
    @submit="handleSubmit"
    @cancel="router.push('/orders')"
    @create-customer="(query) => toast.info(`Create customer: ${query} (demo)`)"
  />
</template>
