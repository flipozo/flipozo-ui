<script setup lang="ts">
import { FormField } from '@/components/admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { CouponFormData } from './types'
import { Info } from '@lucide/vue'
import type { CommerceProduct } from './types'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
withDefaults(defineProps<{ products?: CommerceProduct[]; currencySymbol?: string }>(), {
  products: () => [],
  currencySymbol: '$',
})
const minSpend = defineModel<CouponFormData['minSpend']>('minSpend', { required: true })
const maxSpend = defineModel<CouponFormData['maxSpend']>('maxSpend', { required: true })
const spendBasedOn = defineModel<CouponFormData['spendBasedOn']>('spendBasedOn', { required: true })
const includeCategories = defineModel<CouponFormData['includeCategories']>('includeCategories', {
  required: true,
})
const excludeCategories = defineModel<CouponFormData['excludeCategories']>('excludeCategories', {
  required: true,
})
const includeProducts = defineModel<CouponFormData['includeProducts']>('includeProducts', {
  required: true,
})
const excludeProducts = defineModel<CouponFormData['excludeProducts']>('excludeProducts', {
  required: true,
})
const emailPattern = defineModel<CouponFormData['emailPattern']>('emailPattern', { required: true })
const recurring = defineModel<CouponFormData['recurring']>('recurring', { required: true })
const usageLimit = defineModel<CouponFormData['usageLimit']>('usageLimit', { required: true })
const perUserLimit = defineModel<CouponFormData['perUserLimit']>('perUserLimit', { required: true })
</script>
<template>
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
            >
              {{ currencySymbol }}
            </span>
            <Input :id="id" v-model="minSpend" type="number" placeholder="0.00" class="pl-7" />
          </div>
        </FormField>
        <FormField v-slot="{ id }" label="Max Spend Amount">
          <div class="relative">
            <span
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
            >
              {{ currencySymbol }}
            </span>
            <Input
              :id="id"
              v-model="maxSpend"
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
          <Info class="size-3.5 text-muted-foreground" aria-hidden="true" />
        </p>
        <RadioGroup v-model="spendBasedOn" class="flex flex-wrap gap-5">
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
          <Input :id="id" v-model="includeCategories" placeholder="Any Category" />
        </FormField>
        <FormField v-slot="{ id }" label="Exclude Categories">
          <Input :id="id" v-model="excludeCategories" placeholder="No Categories" />
        </FormField>
      </div>

      <FormField v-slot="{ id }" label="Include Products">
        <Select v-model="includeProducts">
          <SelectTrigger :id="id"><SelectValue placeholder="Select product" /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="p in products" :key="p.id" :value="p.id">
              {{ p.name }}
            </SelectItem>
          </SelectContent>
        </Select>
      </FormField>

      <FormField v-slot="{ id }" label="Excluded Products">
        <Select v-model="excludeProducts">
          <SelectTrigger :id="id"><SelectValue placeholder="Select product" /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="p in products" :key="p.id" :value="p.id">
              {{ p.name }}
            </SelectItem>
          </SelectContent>
        </Select>
      </FormField>

      <FormField v-slot="{ id }" label="By Email Address">
        <Input
          :id="id"
          v-model="emailPattern"
          placeholder="email1@domain.com, *@special.com, ... or regex pattern"
        />
      </FormField>

      <div class="space-y-1.5">
        <p class="text-sm font-medium text-foreground">Recurring Coupon</p>
        <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
          <Checkbox v-model="recurring" />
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
          <Input :id="id" v-model="usageLimit" type="number" placeholder="Total limit" />
        </FormField>
        <FormField v-slot="{ id }" label="Per Logged in User Limit">
          <Input
            :id="id"
            v-model="perUserLimit"
            type="number"
            placeholder="Max limit per logged in user"
          />
        </FormField>
      </div>
    </CardContent>
  </Card>
</template>
