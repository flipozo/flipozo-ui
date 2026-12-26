<script setup lang="ts">
import { FormField } from '@/components/admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { CouponFormData } from './types'
import { useId } from 'vue'
const codeId = useId()
const props = withDefaults(defineProps<{ codePrefix?: string }>(), { codePrefix: 'CPN' })
function generateRandomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = props.codePrefix
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  code.value = out
}
const title = defineModel<CouponFormData['title']>('title', { required: true })
const code = defineModel<CouponFormData['code']>('code', { required: true })
const priority = defineModel<CouponFormData['priority']>('priority', { required: true })
</script>
<template>
  <!-- Basic Information -->
  <Card>
    <CardHeader class="border-b border-border/70 pb-3.5">
      <CardTitle class="text-base">Basic Information</CardTitle>
    </CardHeader>
    <CardContent class="space-y-4 pt-5">
      <FormField v-slot="{ id }" label="Title" required>
        <Input :id="id" v-model="title" placeholder="Enter title" />
      </FormField>

      <div class="grid gap-4 md:grid-cols-2">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label :for="codeId" class="text-sm font-medium text-foreground">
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
          <Input :id="codeId" v-model="code" placeholder="Eg. COUPON10" />
          <p class="text-xs text-muted-foreground">Customers must enter this code at checkout.</p>
        </div>

        <FormField v-slot="{ id }" label="Coupon Priority">
          <Input :id="id" v-model.number="priority" type="number" />
        </FormField>
      </div>
    </CardContent>
  </Card>
</template>
