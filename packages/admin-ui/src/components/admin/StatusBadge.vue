<script setup lang="ts">
import { computed } from 'vue'
import { Badge, type BadgeProps } from '@/components/ui/badge'

const props = withDefaults(
  defineProps<{
    status: string
    label?: string
    class?: string
  }>(),
  {},
)

const statusVariantMap: Record<string, BadgeProps['variant']> = {
  active: 'success',
  approved: 'success',
  completed: 'success',
  paid: 'success',
  published: 'success',
  online: 'success',
  pending: 'warning',
  processing: 'info',
  in_progress: 'info',
  shipped: 'info',
  draft: 'secondary',
  inactive: 'secondary',
  archived: 'secondary',
  suspended: 'destructive',
  failed: 'destructive',
  cancelled: 'destructive',
  rejected: 'destructive',
  out_of_stock: 'destructive',
}

const variant = computed<BadgeProps['variant']>(() => {
  const key = props.status.trim().toLowerCase().replace(/\s+/g, '_')
  return statusVariantMap[key] ?? 'outline'
})

const displayLabel = computed(() => {
  if (props.label) return props.label
  return props.status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
})
</script>

<template>
  <Badge :variant="variant" :class="props.class">
    {{ displayLabel }}
  </Badge>
</template>
