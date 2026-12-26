<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Search, X } from '@lucide/vue'
import type { DataTableFilter } from '@/types/table'
import { Button } from '@/components/ui/button'

import { Input } from '@/components/ui/input'

import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import DataTableColumns from './DataTableColumns.vue'
import DataTableSort from './DataTableSort.vue'
import DataTableFilterTabs from './DataTableFilterTabs.vue'
import { cn } from '@/lib/cn'

export interface ColumnVisibilityOption {
  id: string
  header: string
  visible: boolean
  hideable?: boolean
  sortable?: boolean
}

const props = withDefaults(
  defineProps<{
    search?: string
    searchPlaceholder?: string
    searchHint?: string
    filters?: DataTableFilter[]
    filterValues?: Record<string, string>
    columns?: ColumnVisibilityOption[]
    showColumnToggle?: boolean
    sortBy?: string
    sortDir?: 'asc' | 'desc'
  }>(),
  {
    search: '',
    searchPlaceholder: 'Search...',
    searchHint: 'Search by id, title, amount, code.',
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
  sortColumn: [columnId: string]
  setSort: [columnId: string, dir: 'asc' | 'desc']
  clearSort: []
}>()

const searchOpen = ref(false)
const searchInput = ref<InstanceType<typeof Input>>()
const searchButton = ref<InstanceType<typeof Button>>()
async function openSearch() {
  searchOpen.value = true
  await nextTick()
  searchInput.value?.$el.focus()
}

async function closeSearch() {
  searchOpen.value = false
  emit('update:search', '')
  await nextTick()
  searchButton.value?.$el.focus()
}
const advancedOpen = ref(false)

const primaryFilter = computed(() => props.filters[0])
const extraFilters = computed(() => props.filters.slice(1))
const hasActiveFilters = computed(
  () =>
    Boolean(props.search?.trim()) ||
    Object.values(props.filterValues || {}).some((v) => Boolean(v)),
)
</script>

<template>
  <div class="w-full px-4 py-3">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <DataTableFilterTabs
        :filter="primaryFilter"
        :filter-values="filterValues"
        @update:filter="(key, value) => emit('update:filter', key, value)"
      />
      <div class="flex flex-wrap items-center gap-2.5">
        <label
          v-if="extraFilters.length"
          class="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-foreground select-none"
        >
          <Switch v-model="advancedOpen" aria-label="Advanced Filter" />
          <span class="hidden sm:inline">Advanced Filter</span>
        </label>

        <slot name="actions" />

        <TooltipProvider :delay-duration="0">
          <div class="flex items-center gap-2">
            <Tooltip v-if="!searchOpen && !search">
              <TooltipTrigger>
                <Button
                  ref="searchButton"
                  variant="outline"
                  size="icon"
                  class="size-9 text-muted-foreground"
                  aria-label="Toggle search"
                  @click="openSearch"
                >
                  <Search class="size-4" aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Search</TooltipContent>
            </Tooltip>

            <DataTableColumns
              v-if="showColumnToggle"
              :columns="columns"
              @toggle-column="emit('toggleColumn', $event)"
            />
            <DataTableSort
              :columns="columns"
              :sort-by="sortBy"
              :sort-dir="sortDir"
              @set-sort="(id, dir) => emit('setSort', id, dir)"
              @clear-sort="emit('clearSort')"
            />
          </div>
        </TooltipProvider>
      </div>
    </div>

    <div
      :inert="!searchOpen && !search"
      :class="
        cn(
          'grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out',
          searchOpen || search
            ? 'mt-3 grid-rows-[1fr] opacity-100'
            : 'mt-0 grid-rows-[0fr] opacity-0 pointer-events-none',
        )
      "
      @keydown.esc="closeSearch"
    >
      <div class="overflow-hidden">
        <div class="flex items-center gap-3 p-0.5">
          <div class="relative flex-1">
            <Search
              class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              ref="searchInput"
              :model-value="search"
              :placeholder="searchPlaceholder"
              aria-label="Search table"
              :tabindex="searchOpen || search ? 0 : -1"
              class="h-9 w-full rounded-lg pl-9 text-sm"
              @update:model-value="emit('update:search', String($event))"
            />
          </div>
          <button
            type="button"
            aria-label="Close search"
            :tabindex="searchOpen || search ? 0 : -1"
            class="shrink-0 px-1 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground cursor-pointer"
            @click="closeSearch"
          >
            Cancel
          </button>
        </div>
        <p v-if="searchHint" class="mt-1.5 px-0.5 text-xs text-muted-foreground">
          {{ searchHint }}
        </p>
      </div>
    </div>

    <div
      v-if="extraFilters.length > 0"
      :inert="!advancedOpen"
      :class="
        cn(
          'grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out',
          advancedOpen
            ? 'mt-3 grid-rows-[1fr] opacity-100'
            : 'mt-0 grid-rows-[0fr] opacity-0 pointer-events-none',
        )
      "
    >
      <div class="overflow-hidden">
        <div class="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <select
            v-for="filter in extraFilters"
            :key="filter.key"
            :aria-label="filter.label"
            :value="filterValues[filter.key] ?? ''"
            :tabindex="advancedOpen ? 0 : -1"
            class="h-8 rounded-lg border border-border bg-card px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            @change="emit('update:filter', filter.key, ($event.target as HTMLSelectElement).value)"
          >
            <option value="">All {{ filter.label }}</option>
            <option v-for="opt in filter.options" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>

          <Button
            v-if="hasActiveFilters"
            variant="ghost"
            size="sm"
            :tabindex="advancedOpen ? 0 : -1"
            class="h-8 px-2 text-xs text-muted-foreground"
            @click="emit('reset')"
          >
            <X class="size-3.5" aria-hidden="true" />
            Reset filters
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
