<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  CouponFormView,
  useToast,
  type CommerceActivity,
  type CouponFormData,
} from '@flipozo/admin-ui'
import { INITIAL_COUPONS, INITIAL_PRODUCTS } from '@/mocks/data'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const saving = ref(false)

const isEdit = computed(() => Boolean(route.params.id))
const existing = computed(() =>
  isEdit.value ? INITIAL_COUPONS.find((c) => c.id === String(route.params.id)) : undefined,
)

const initialValue = computed<Partial<CouponFormData> | undefined>(() => {
  const c = existing.value
  if (!c) return undefined
  return {
    ...c,
    maxDiscount: c.maxDiscount != null ? String(c.maxDiscount) : '',
    minSpend: c.minSpend != null ? String(c.minSpend) : '',
    maxSpend: c.maxSpend != null ? String(c.maxSpend) : '',
    usageLimit: c.usageLimit != null ? String(c.usageLimit) : '',
    perUserLimit: c.perUserLimit != null ? String(c.perUserLimit) : '',
  }
})

const activities = computed<CommerceActivity[]>(() => {
  if (!isEdit.value || !existing.value) return []
  return [
    {
      id: 'act-updated',
      time: existing.value.updatedAt,
      title: 'Coupon Updated',
      actor: 'Admin',
      detail: `Coupon "${existing.value.title}" updated.`,
    },
    {
      id: 'act-created',
      time: existing.value.createdAt,
      title: 'Coupon Created',
      actor: 'Admin',
      detail: `Coupon "${existing.value.title}" created.`,
    },
  ]
})

function handleSubmit() {
  saving.value = true
  setTimeout(() => {
    saving.value = false
    toast.success(isEdit.value ? 'Coupon updated (demo)' : 'Coupon created (demo)')
    router.push('/coupons')
  }, 500)
}
</script>

<template>
  <CouponFormView
    :initial-value="initialValue"
    :products="INITIAL_PRODUCTS"
    :activities="activities"
    :is-edit="isEdit"
    :loading="saving"
    code-prefix="FLZ"
    @submit="handleSubmit"
    @cancel="router.push('/coupons')"
    @copy-code="(code) => toast.success(`Copied ${code}`)"
    @validation-error="(msg) => toast.error(msg)"
  />
</template>
