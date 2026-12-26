<script setup lang="ts">
import { FormField } from '@/components/admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { CouponFormData } from './types'
import { Checkbox } from '@/components/ui/checkbox'
const startDate = defineModel<CouponFormData['startDate']>('startDate', { required: true })
const hasEndDate = defineModel<CouponFormData['hasEndDate']>('hasEndDate', { required: true })
const endDate = defineModel<CouponFormData['endDate']>('endDate', { required: true })
</script>
<template>
  <Card>
    <CardHeader class="border-b border-border/70 pb-3.5">
      <CardTitle class="text-base">Schedule</CardTitle>
    </CardHeader>
    <CardContent class="space-y-3 pt-5">
      <FormField v-slot="{ id }" label="Start Date & Time">
        <Input :id="id" v-model="startDate" type="datetime-local" />
      </FormField>

      <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
        <Checkbox v-model="hasEndDate" />
        Set end date &amp; time
      </label>

      <FormField v-if="hasEndDate" v-slot="{ id }" label="End Date & Time">
        <Input :id="id" v-model="endDate" type="datetime-local" />
      </FormField>
    </CardContent>
  </Card>
</template>
