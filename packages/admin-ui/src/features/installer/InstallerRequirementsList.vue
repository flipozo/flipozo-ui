<script setup lang="ts">
import { AlertTriangle, FolderCheck, XCircle } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/admin'
import type { InstallerRequirement } from './types'

withDefaults(
  defineProps<{
    items: InstallerRequirement[]
    loading?: boolean
    recheckLabel?: string
  }>(),
  {
    loading: false,
    recheckLabel: 'Re-check',
  },
)

const emit = defineEmits<{
  recheck: []
}>()

function badgeStatus(status: InstallerRequirement['status']): string {
  if (status === 'passed') return 'active'
  if (status === 'warning') return 'pending'
  return 'failed'
}

function badgeLabel(status: InstallerRequirement['status']): string {
  if (status === 'passed') return 'Passed'
  if (status === 'warning') return 'Warning'
  return 'Failed'
}
</script>

<template>
  <div class="space-y-3">
    <div v-if="recheckLabel" class="flex justify-end">
      <Button variant="outline" size="sm" :loading="loading" @click="emit('recheck')">
        {{ recheckLabel }}
      </Button>
    </div>

    <div
      v-for="item in items"
      :key="item.id"
      class="flex items-center justify-between gap-3 rounded-lg border border-border px-3.5 py-2.5"
    >
      <div class="flex min-w-0 items-center gap-3">
        <FolderCheck
          v-if="item.status === 'passed'"
          class="size-4 shrink-0 text-success"
          aria-hidden="true"
        />
        <AlertTriangle
          v-else-if="item.status === 'warning'"
          class="size-4 shrink-0 text-warning"
          aria-hidden="true"
        />
        <XCircle v-else class="size-4 shrink-0 text-destructive" aria-hidden="true" />
        <div class="min-w-0">
          <p class="text-sm font-medium text-foreground">{{ item.label }}</p>
          <p class="text-xs text-muted-foreground">{{ item.detail }}</p>
        </div>
      </div>
      <StatusBadge :status="badgeStatus(item.status)" :label="badgeLabel(item.status)" />
    </div>
  </div>
</template>
