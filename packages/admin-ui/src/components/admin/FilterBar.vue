<script setup lang="ts">
import { computed } from 'vue'
import { RotateCcw, Search } from 'lucide-vue-next'
import type { DataTableFilter } from '@/types/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const props = withDefaults(
  defineProps<{
    search?: string
    searchPlaceholder?: string
    filters?: DataTableFilter[]
    filterValues?: Record<string, string>
  }>(),
  {
    search: '',
    searchPlaceholder: 'Search...',
    filters: () => [],
    filterValues: () => ({}),
  },
)

const emit = defineEmits<{
  'update:search': [value: string]
  'update:filter': [key: string, value: string]
  reset: []
}>()

const hasActiveFilters = computed(
  () =>
    props.search.trim().length > 0 ||
    Object.values(props.filterValues).some((v) => v && v !== 'all'),
)
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <div class="relative min-w-[200px] flex-1 sm:max-w-xs">
      <Search
        class="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        :model-value="search"
        :placeholder="searchPlaceholder"
        aria-label="Search table"
        class="pl-8"
        @update:model-value="emit('update:search', $event)"
      />
    </div>

    <div v-for="filter in filters" :key="filter.key" class="w-40">
      <Select
        :model-value="filterValues[filter.key] || 'all'"
        @update:model-value="emit('update:filter', filter.key, $event === 'all' ? '' : $event)"
      >
        <SelectTrigger :aria-label="filter.label">
          <SelectValue :placeholder="filter.placeholder || filter.label" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All {{ filter.label }}</SelectItem>
          <SelectItem
            v-for="option in filter.options"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <Button
      v-if="hasActiveFilters"
      variant="ghost"
      size="sm"
      @click="emit('reset')"
    >
      <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
      Reset
    </Button>
  </div>
</template>
