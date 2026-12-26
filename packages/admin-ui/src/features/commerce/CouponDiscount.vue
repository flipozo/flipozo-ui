<script setup lang="ts">
import { FormField } from '@/components/admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { CouponFormData } from './types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
withDefaults(defineProps<{ currencySymbol?: string }>(), { currencySymbol: '$' })
const type = defineModel<CouponFormData['type']>('type', { required: true })
const amount = defineModel<CouponFormData['amount']>('amount', { required: true })
const maxDiscount = defineModel<CouponFormData['maxDiscount']>('maxDiscount', { required: true })
</script>
<template>
  <!-- Discount Details -->
  <Card>
    <CardHeader class="border-b border-border/70 pb-3.5">
      <CardTitle class="text-base">Discount Details</CardTitle>
    </CardHeader>
    <CardContent class="pt-5">
      <div :class="['grid gap-4', type === 'percentage' ? 'md:grid-cols-3' : 'md:grid-cols-2']">
        <FormField v-slot="{ id }" label="Type" required>
          <Select v-model="type">
            <SelectTrigger :id="id"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="fixed">Fixed</SelectItem>
              <SelectItem value="percentage">Percentage</SelectItem>
            </SelectContent>
          </Select>
        </FormField>

        <FormField
          v-slot="{ id }"
          :label="type === 'percentage' ? 'Discount Percentage (%)' : 'Discount Amount'"
          required
        >
          <div class="relative">
            <span
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
            >
              {{ type === 'percentage' ? '%' : currencySymbol }}
            </span>
            <Input :id="id" v-model.number="amount" type="number" class="pl-7" />
          </div>
        </FormField>

        <FormField v-if="type === 'percentage'" v-slot="{ id }" label="Max Discount Amount">
          <div class="relative">
            <span
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
            >
              {{ currencySymbol }}
            </span>
            <Input
              :id="id"
              v-model="maxDiscount"
              type="number"
              placeholder="leave empty or 0 for no max limit"
              class="pl-7"
            />
          </div>
        </FormField>
      </div>
    </CardContent>
  </Card>
</template>
