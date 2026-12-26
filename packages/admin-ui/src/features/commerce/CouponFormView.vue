<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Check, Copy } from '@lucide/vue'
import CouponCode from './CouponCode.vue'
import CouponDiscount from './CouponDiscount.vue'
import CouponRestrictions from './CouponRestrictions.vue'
import CouponSchedule from './CouponSchedule.vue'
import { FormField } from '@/components/admin'
import { Breadcrumbs } from '@/components/navigation'
import type { BreadcrumbItem } from '@/types/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import { Textarea } from '@/components/ui/textarea'
import type { CommerceActivity, CommerceProduct, CouponFormData } from './types'

const props = withDefaults(
  defineProps<{
    initialValue?: Partial<CouponFormData>
    products?: CommerceProduct[]
    activities?: CommerceActivity[]
    isEdit?: boolean
    loading?: boolean
    currencySymbol?: string
    codePrefix?: string
    breadcrumbs?: BreadcrumbItem[]
  }>(),
  {
    products: () => [],
    activities: () => [],
    isEdit: false,
    loading: false,
    currencySymbol: '$',
    codePrefix: 'CPN',
  },
)

const emit = defineEmits<{
  submit: [payload: CouponFormData]
  cancel: []
  copyCode: [code: string]
  validationError: [message: string]
}>()

function toDateTimeLocal(value?: string): string {
  if (!value) return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  // Already in YYYY-MM-DDTHH:mm (or YYYY-MM-DD HH:mm[:ss]) without timezone
  const localMatch = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::\d{2})?$/.exec(trimmed)
  if (localMatch) return `${localMatch[1]}T${localMatch[2]}`
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return `${trimmed}T00:00`

  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`
}

function createState(initial?: Partial<CouponFormData>) {
  return {
    title: initial?.title ?? '',
    code: initial?.code ?? '',
    priority: initial?.priority ?? 0,
    type: initial?.type ?? ('fixed' as 'fixed' | 'percentage'),
    amount: initial?.amount ?? 0,
    maxDiscount: initial?.maxDiscount ?? '',
    minSpend: initial?.minSpend ?? '',
    maxSpend: initial?.maxSpend ?? '',
    spendBasedOn: initial?.spendBasedOn ?? ('subtotal' as 'subtotal' | 'total'),
    includeCategories: initial?.includeCategories ?? '',
    excludeCategories: initial?.excludeCategories ?? '',
    includeProducts: initial?.includeProducts ?? '',
    excludeProducts: initial?.excludeProducts ?? '',
    emailPattern: initial?.emailPattern ?? '',
    recurring: initial?.recurring ?? false,
    usageLimit: initial?.usageLimit ?? '',
    perUserLimit: initial?.perUserLimit ?? '',
    status: initial?.status ?? ('active' as 'active' | 'disabled' | 'expired'),
    notes: initial?.notes ?? '',
    stackable: initial?.stackable ? 'yes' : 'no',
    startDate: toDateTimeLocal(initial?.startDate),
    hasEndDate: initial?.hasEndDate ?? Boolean(initial?.endDate),
    endDate: toDateTimeLocal(initial?.endDate),
  }
}

const form = ref(createState(props.initialValue))

watch(
  () => props.initialValue,
  (val) => {
    form.value = createState(val)
  },
)

const resolvedBreadcrumbs = computed<BreadcrumbItem[]>(() => {
  if (props.breadcrumbs) return props.breadcrumbs
  return props.isEdit
    ? [
        { label: 'Coupons', href: '/coupons' },
        { label: 'Edit Coupon' },
        { label: form.value.title || 'Coupon' },
      ]
    : [{ label: 'Coupons', href: '/coupons' }, { label: 'Add Coupon' }]
})

async function copyCode() {
  if (!form.value.code) return
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(form.value.code)
  }
  emit('copyCode', form.value.code)
}

function handleSave() {
  if (!form.value.title.trim() || !form.value.code.trim()) {
    emit('validationError', 'Title and Code are required')
    return
  }
  emit('submit', {
    ...form.value,
    stackable: form.value.stackable === 'yes',
  })
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="handleSave">
    <!-- Top Bar -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="sr-only">{{ isEdit ? 'Edit Coupon' : 'Create Coupon' }}</h1>
      <Breadcrumbs :items="resolvedBreadcrumbs" />
      <div class="flex items-center gap-2">
        <Button type="button" variant="outline" @click="emit('cancel')">Cancel</Button>
        <Button type="submit" shortcut="⌘S" :loading="loading">Save</Button>
      </div>
    </div>

    <!-- 2-Column Layout -->
    <div class="grid gap-5 lg:grid-cols-3">
      <!-- Left Main Form -->
      <div class="space-y-5 lg:col-span-2">
        <CouponCode
          v-model:title="form.title"
          v-model:code="form.code"
          v-model:priority="form.priority"
          :code-prefix="codePrefix"
        />

        <CouponDiscount
          v-model:type="form.type"
          v-model:amount="form.amount"
          v-model:max-discount="form.maxDiscount"
          :currency-symbol="currencySymbol"
        />

        <CouponRestrictions
          v-model:min-spend="form.minSpend"
          v-model:max-spend="form.maxSpend"
          v-model:spend-based-on="form.spendBasedOn"
          v-model:include-categories="form.includeCategories"
          v-model:exclude-categories="form.excludeCategories"
          v-model:include-products="form.includeProducts"
          v-model:exclude-products="form.excludeProducts"
          v-model:email-pattern="form.emailPattern"
          v-model:recurring="form.recurring"
          v-model:usage-limit="form.usageLimit"
          v-model:per-user-limit="form.perUserLimit"
          :products="products"
          :currency-symbol="currencySymbol"
        />

        <!-- Additional Information -->
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Additional Information</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <div class="space-y-2">
              <p class="text-sm font-medium text-foreground">Status</p>
              <RadioGroup v-model="form.status" class="flex flex-wrap gap-5">
                <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                  <RadioGroupItem value="active" />
                  Active
                </label>
                <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                  <RadioGroupItem value="disabled" />
                  Disabled
                </label>
                <label class="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                  <RadioGroupItem value="expired" />
                  Expired
                </label>
              </RadioGroup>
            </div>

            <FormField v-slot="{ id }" label="Internal Notes">
              <Textarea :id="id" v-model="form.notes" :rows="3" placeholder="Enter note" />
            </FormField>

            <div class="space-y-2">
              <p class="text-sm font-medium text-foreground">Stackable</p>
              <RadioGroup v-model="form.stackable" class="flex gap-5">
                <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                  <RadioGroupItem value="yes" />
                  Yes
                </label>
                <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                  <RadioGroupItem value="no" />
                  No
                </label>
              </RadioGroup>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Right Sidebar -->
      <div class="space-y-5">
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Summary</CardTitle>
          </CardHeader>
          <CardContent class="pt-5 text-sm">
            <div v-if="form.code" class="flex items-center gap-2">
              <span class="text-foreground"
                >Coupon code:
                <strong class="font-semibold text-title">{{ form.code }}</strong></span
              >
              <button
                type="button"
                class="text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Copy coupon code"
                @click="copyCode"
              >
                <Copy class="size-3.5" aria-hidden="true" />
              </button>
            </div>
            <p v-else class="text-muted-foreground">No discount code yet</p>
          </CardContent>
        </Card>

        <CouponSchedule
          v-model:start-date="form.startDate"
          v-model:has-end-date="form.hasEndDate"
          v-model:end-date="form.endDate"
        />

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Activity</CardTitle>
          </CardHeader>
          <CardContent class="pt-5">
            <ol
              v-if="activities.length > 0"
              class="relative space-y-5 border-l border-dashed border-border pl-6"
            >
              <li v-for="act in activities" :key="act.id" class="relative">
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
                <p class="mt-0.5 text-xs text-muted-foreground">{{ act.detail }}</p>
              </li>
            </ol>
            <p v-else class="text-center text-sm text-muted-foreground">No activity found.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  </form>
</template>
