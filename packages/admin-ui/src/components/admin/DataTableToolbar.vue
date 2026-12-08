<script setup lang="ts">
import { Columns3 } from 'lucide-vue-next'
import type { DataTableFilter } from '@/types/table'
import FilterBar from './FilterBar.vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export interface ColumnVisibilityOption {
  id: string
  header: string
  visible: boolean
  hideable?: boolean
}

withDefaults(
  defineProps<{
    search?: string
    searchPlaceholder?: string
    filters?: DataTableFilter[]
    filterValues?: Record<string, string>
    columns?: ColumnVisibilityOption[]
    showColumnToggle?: boolean
  }>(),
  {
    search: '',
    filters: () => [],
    filterValues: () => ({}),
    columns: () => [],
    showColumnToggle: true,
  },
)

const emit = defineEmits<{
  'update:search': [value: string]
  'update:filter': [key: string, value: string]
  reset: []
  toggleColumn: [columnId: string]
}>()
</script>

<template>
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <FilterBar
      :search="search"
      :search-placeholder="searchPlaceholder"
      :filters="filters"
      :filter-values="filterValues"
      @update:search="emit('update:search', $event)"
      @update:filter="(k, v) => emit('update:filter', k, v)"
      @reset="emit('reset')"
    />

    <div class="flex items-center gap-2 shrink-0">
      <slot name="actions" />

      <DropdownMenu v-if="showColumnToggle && columns.some((c) => c.hideable !== false)">
        <DropdownMenuTrigger>
          <Button variant="outline" size="sm">
            <Columns3 class="h-3.5 w-3.5" aria-hidden="true" />
            Columns
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-48">
          <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            v-for="col in columns.filter((c) => c.hideable !== false)"
            :key="col.id"
            @select="emit('toggleColumn', col.id)"
          >
            <span class="flex w-full items-center justify-between">
              <span>{{ col.header }}</span>
              <span class="text-xs text-primary">{{ col.visible ? '✓' : '' }}</span>
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </div>
</template>
