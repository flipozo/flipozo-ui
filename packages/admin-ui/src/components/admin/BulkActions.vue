<script setup lang="ts" generic="TData">
import { X } from 'lucide-vue-next'
import type { BulkActionItem } from '@/types/table'
import { Button } from '@/components/ui/button'

defineProps<{
  selectedRows: TData[]
  selectedIds: string[]
  actions: BulkActionItem<TData>[]
}>()

const emit = defineEmits<{
  clear: []
}>()
</script>

<template>
  <div
    v-if="selectedIds.length > 0"
    role="region"
    aria-label="Bulk actions"
    class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-accent/50 px-4 py-2.5 text-sm"
  >
    <div class="flex items-center gap-2 font-medium text-foreground">
      <span>{{ selectedIds.length }} selected</span>
      <button
        type="button"
        aria-label="Clear selection"
        class="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
        @click="emit('clear')"
      >
        <X class="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <Button
        v-for="action in actions"
        :key="action.id"
        size="sm"
        :variant="action.variant === 'destructive' ? 'destructive' : 'outline'"
        :disabled="action.disabled"
        @click="action.onAction(selectedRows, selectedIds)"
      >
        <component :is="action.icon" v-if="action.icon" class="h-3.5 w-3.5" aria-hidden="true" />
        {{ action.label }}
      </Button>
    </div>
  </div>
</template>
