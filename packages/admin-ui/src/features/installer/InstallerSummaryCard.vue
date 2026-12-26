<script setup lang="ts">
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

withDefaults(
  defineProps<{
    title?: string
    description?: string
  }>(),
  {
    title: 'Summary',
  },
)
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>{{ title }}</CardTitle>
      <CardDescription v-if="description">{{ description }}</CardDescription>
    </CardHeader>
    <CardContent class="space-y-4 text-sm">
      <slot />
    </CardContent>
  </Card>
</template>
