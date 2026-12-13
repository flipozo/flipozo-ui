<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Check, Copy, Info } from '@lucide/vue'
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  FormField,
  Input,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  useToast,
} from '@flipozo/admin-ui'
import { INITIAL_COUPONS, INITIAL_PRODUCTS } from '@/mocks/data'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const isEdit = computed(() => Boolean(route.params.id))
const existing = computed(() =>
  isEdit.value ? INITIAL_COUPONS.find((c) => c.id === String(route.params.id)) : undefined,
)

const saving = ref(false)
const form = ref({
  title: existing.value?.title ?? '',
  code: existing.value?.code ?? '',
  priority: existing.value?.priority ?? 0,
  type: (existing.value?.type ?? 'fixed') as 'fixed' | 'percentage',
  amount: existing.value?.amount ?? 0,
  maxDiscount: existing.value?.maxDiscount ?? '',
  minSpend: existing.value?.minSpend ?? '',
  maxSpend: existing.value?.maxSpend ?? '',
  spendBasedOn: (existing.value?.spendBasedOn ?? 'subtotal') as 'subtotal' | 'total',
  includeCategories: existing.value?.includeCategories ?? '',
  excludeCategories: existing.value?.excludeCategories ?? '',
  includeProducts: existing.value?.includeProducts ?? '',
  excludeProducts: existing.value?.excludeProducts ?? '',
  emailPattern: existing.value?.emailPattern ?? '',
  recurring: existing.value?.recurring ?? false,
  usageLimit: existing.value?.usageLimit ?? '',
  perUserLimit: existing.value?.perUserLimit ?? '',
  status: (existing.value?.status ?? 'active') as 'active' | 'disabled' | 'expired',
  notes: existing.value?.notes ?? '',
  stackable: existing.value?.stackable ? 'yes' : 'no',
  startDate: existing.value?.startDate ?? '',
  hasEndDate: existing.value?.hasEndDate ?? false,
  endDate: existing.value?.endDate ?? '',
})

const breadcrumbs = computed(() =>
  isEdit.value
    ? [
        { label: 'Coupons', href: '/coupons' },
        { label: 'Edit Coupon' },
        { label: form.value.title || existing.value?.title || 'Coupon' },
      ]
    : [{ label: 'Coupons', href: '/coupons' }, { label: 'Add Coupon' }],
)

function generateRandomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = 'FLZ'
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  form.value.code = out
}

async function copyCode() {
  if (!form.value.code) return
  await navigator.clipboard.writeText(form.value.code)
  toast.success(`Copied ${form.value.code}`)
}

function handleSave() {
  if (!form.value.title.trim() || !form.value.code.trim()) {
    toast.error('Title and Code are required')
    return
  }
  saving.value = true
  setTimeout(() => {
    saving.value = false
    toast.success(isEdit.value ? 'Coupon updated (demo)' : 'Coupon created (demo)')
    router.push('/coupons')
  }, 500)
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="handleSave">
    <!-- Top Bar -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="sr-only">{{ isEdit ? 'Edit Coupon' : 'Create Coupon' }}</h1>
      <Breadcrumbs :items="breadcrumbs" />
      <div class="flex items-center gap-2">
        <Button type="button" variant="outline" @click="router.push('/coupons')">Cancel</Button>
        <Button type="submit" shortcut="⌘S" :loading="saving">Save</Button>
      </div>
    </div>

    <!-- 2-Column Layout -->
    <div class="grid gap-5 lg:grid-cols-3">
      <!-- Left Main Form -->
      <div class="space-y-5 lg:col-span-2">
        <!-- Basic Information -->
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Basic Information</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <FormField v-slot="{ id }" label="Title" required>
              <Input :id="id" v-model="form.title" placeholder="Enter title" />
            </FormField>

            <div class="grid gap-4 md:grid-cols-2">
              <div class="space-y-1.5">
                <div class="flex items-center justify-between">
                  <label for="coupon-code" class="text-sm font-medium text-foreground">
                    Code <span class="text-destructive">*</span>
                  </label>
                  <button
                    type="button"
                    class="text-xs font-medium text-muted-foreground underline hover:text-foreground cursor-pointer"
                    @click="generateRandomCode"
                  >
                    Generate Random Code
                  </button>
                </div>
                <Input id="coupon-code" v-model="form.code" placeholder="Eg. COUPON10" />
                <p class="text-xs text-muted-foreground">
                  Customers must enter this code at checkout.
                </p>
              </div>

              <FormField v-slot="{ id }" label="Coupon Priority">
                <Input :id="id" v-model.number="form.priority" type="number" />
              </FormField>
            </div>
          </CardContent>
        </Card>

        <!-- Discount Details -->
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Discount Details</CardTitle>
          </CardHeader>
          <CardContent class="pt-5">
            <div
              :class="[
                'grid gap-4',
                form.type === 'percentage' ? 'md:grid-cols-3' : 'md:grid-cols-2',
              ]"
            >
              <FormField v-slot="{ id }" label="Type" required>
                <Select v-model="form.type">
                  <SelectTrigger :id="id"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fixed</SelectItem>
                    <SelectItem value="percentage">Percentage</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>

              <FormField
                v-slot="{ id }"
                :label="form.type === 'percentage' ? 'Discount Percentage (%)' : 'Discount Amount'"
                required
              >
                <div class="relative">
                  <span
                    class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
                  >
                    {{ form.type === 'percentage' ? '%' : '$' }}
                  </span>
                  <Input :id="id" v-model.number="form.amount" type="number" class="pl-7" />
                </div>
              </FormField>

              <FormField
                v-if="form.type === 'percentage'"
                v-slot="{ id }"
                label="Max Discount Amount"
              >
                <div class="relative">
                  <span
                    class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
                    >$</span
                  >
                  <Input
                    :id="id"
                    v-model="form.maxDiscount"
                    type="number"
                    placeholder="leave empty or 0 for no max limit"
                    class="pl-7"
                  />
                </div>
              </FormField>
            </div>
          </CardContent>
        </Card>

        <!-- Usage Restrictions -->
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Usage Restrictions</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <div class="grid gap-4 md:grid-cols-2">
              <FormField v-slot="{ id }" label="Min Spend Amount">
                <div class="relative">
                  <span
                    class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
                    >$</span
                  >
                  <Input
                    :id="id"
                    v-model="form.minSpend"
                    type="number"
                    placeholder="0.00"
                    class="pl-7"
                  />
                </div>
              </FormField>
              <FormField v-slot="{ id }" label="Max Spend Amount">
                <div class="relative">
                  <span
                    class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
                    >$</span
                  >
                  <Input
                    :id="id"
                    v-model="form.maxSpend"
                    type="number"
                    placeholder="leave empty or 0 for no max limit"
                    class="pl-7"
                  />
                </div>
              </FormField>
            </div>

            <div class="space-y-2">
              <p class="inline-flex items-center gap-1 text-sm font-medium text-foreground">
                Spend Amount Based On
                <Info class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </p>
              <RadioGroup v-model="form.spendBasedOn" class="flex flex-wrap gap-5">
                <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                  <RadioGroupItem value="subtotal" />
                  Subtotal (items only)
                </label>
                <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                  <RadioGroupItem value="total" />
                  Total (includes shipping &amp; fees)
                </label>
              </RadioGroup>
            </div>

            <div class="grid gap-4 md:grid-cols-2">
              <FormField v-slot="{ id }" label="Include Categories">
                <Input :id="id" v-model="form.includeCategories" placeholder="Any Category" />
              </FormField>
              <FormField v-slot="{ id }" label="Exclude Categories">
                <Input :id="id" v-model="form.excludeCategories" placeholder="No Categories" />
              </FormField>
            </div>

            <FormField v-slot="{ id }" label="Include Products">
              <Select v-model="form.includeProducts">
                <SelectTrigger :id="id"><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="p in INITIAL_PRODUCTS" :key="p.id" :value="p.id">{{
                    p.name
                  }}</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField v-slot="{ id }" label="Excluded Products">
              <Select v-model="form.excludeProducts">
                <SelectTrigger :id="id"><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="p in INITIAL_PRODUCTS" :key="p.id" :value="p.id">{{
                    p.name
                  }}</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField v-slot="{ id }" label="By Email Address">
              <Input
                :id="id"
                v-model="form.emailPattern"
                placeholder="email1@domain.com, *@special.com, ... or regex pattern"
              />
            </FormField>

            <div class="space-y-1.5">
              <p class="text-sm font-medium text-foreground">Recurring Coupon</p>
              <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                <Checkbox v-model="form.recurring" />
                Make this coupon recurring
              </label>
            </div>
          </CardContent>
        </Card>

        <!-- Maximum Discount Uses -->
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Maximum Discount Uses</CardTitle>
          </CardHeader>
          <CardContent class="pt-5">
            <div class="grid gap-4 md:grid-cols-2">
              <FormField v-slot="{ id }" label="Total Limit">
                <Input :id="id" v-model="form.usageLimit" type="number" placeholder="Total limit" />
              </FormField>
              <FormField v-slot="{ id }" label="Per Logged in User Limit">
                <Input
                  :id="id"
                  v-model="form.perUserLimit"
                  type="number"
                  placeholder="Max limit per logged in user"
                />
              </FormField>
            </div>
          </CardContent>
        </Card>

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
                <Copy class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <p v-else class="text-muted-foreground">No discount code yet</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Schedule</CardTitle>
          </CardHeader>
          <CardContent class="space-y-3 pt-5">
            <FormField v-slot="{ id }" label="Start Date & Time">
              <Input :id="id" v-model="form.startDate" type="datetime-local" />
            </FormField>

            <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <Checkbox v-model="form.hasEndDate" />
              Set end date &amp; time
            </label>

            <FormField v-if="form.hasEndDate" v-slot="{ id }" label="End Date & Time">
              <Input :id="id" v-model="form.endDate" type="datetime-local" />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Activity</CardTitle>
          </CardHeader>
          <CardContent class="pt-5">
            <ol
              v-if="isEdit && existing"
              class="relative space-y-5 border-l border-dashed border-border pl-6"
            >
              <li class="relative">
                <span
                  class="absolute -left-[33px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-success text-white"
                >
                  <Check class="h-2.5 w-2.5" aria-hidden="true" />
                </span>
                <p class="text-xs text-muted-foreground">{{ existing.updatedAt }}</p>
                <div class="mt-0.5 flex items-center gap-2">
                  <span class="text-sm font-medium text-title">Coupon Updated</span>
                  <Badge variant="info">Admin</Badge>
                </div>
                <p class="mt-0.5 text-xs text-muted-foreground">
                  Coupon "{{ existing.title }}" updated.
                </p>
              </li>
              <li class="relative">
                <span
                  class="absolute -left-[33px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-success text-white"
                >
                  <Check class="h-2.5 w-2.5" aria-hidden="true" />
                </span>
                <p class="text-xs text-muted-foreground">{{ existing.createdAt }}</p>
                <div class="mt-0.5 flex items-center gap-2">
                  <span class="text-sm font-medium text-title">Coupon Created</span>
                  <Badge variant="info">Admin</Badge>
                </div>
                <p class="mt-0.5 text-xs text-muted-foreground">
                  Coupon "{{ existing.title }}" created.
                </p>
              </li>
            </ol>
            <p v-else class="text-center text-sm text-muted-foreground">No activity found.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  </form>
</template>
