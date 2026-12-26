<script setup lang="ts">
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/components/admin'

withDefaults(
  defineProps<{
    title?: string
    metaTitle: string
    metaDescription: string
    metaTitlePlaceholder?: string
    metaDescriptionPlaceholder?: string
  }>(),
  {
    title: 'SEO',
    metaTitlePlaceholder: 'Search engine title',
    metaDescriptionPlaceholder: 'Brief summary for search results',
  },
)

const emit = defineEmits<{
  'update:metaTitle': [value: string]
  'update:metaDescription': [value: string]
}>()
</script>

<template>
  <Card>
    <CardHeader class="border-b border-border/70 pb-3.5">
      <CardTitle class="text-sm font-medium">{{ title }}</CardTitle>
    </CardHeader>
    <CardContent class="space-y-4 pt-5">
      <FormField v-slot="{ id }" label="Meta Title">
        <Input
          :id="id"
          :model-value="metaTitle"
          :placeholder="metaTitlePlaceholder"
          @update:model-value="emit('update:metaTitle', String($event))"
        />
      </FormField>
      <FormField v-slot="{ id }" label="Meta Description">
        <Textarea
          :id="id"
          :model-value="metaDescription"
          :rows="3"
          :placeholder="metaDescriptionPlaceholder"
          @update:model-value="emit('update:metaDescription', String($event))"
        />
      </FormField>
    </CardContent>
  </Card>
</template>
