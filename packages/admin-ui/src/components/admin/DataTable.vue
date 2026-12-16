<script setup lang="ts" generic="TData">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/vue'
import type {
  BulkActionItem,
  DataTableColumn,
  DataTableFilter,
  DataTableQueryState,
  SortDirection,
} from '@/types/table'
import DataTableToolbar, { type ColumnVisibilityOption } from './DataTableToolbar.vue'
import BulkActions from './BulkActions.vue'
import EmptyState from './EmptyState.vue'
import ErrorState from './ErrorState.vue'
import LoadingState from './LoadingState.vue'
import { Checkbox } from '@/components/ui/checkbox'
import { Pagination } from '@/components/ui/pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    rows: TData[]
    columns: DataTableColumn<TData>[]
    getRowId: (row: TData) => string
    mode?: 'client' | 'server'
    total?: number
    page?: number
    pageSize?: number
    pageSizeOptions?: number[]
    loading?: boolean
    error?: string | null
    selectable?: boolean
    bulkActions?: BulkActionItem<TData>[]
    filters?: DataTableFilter[]
    searchPlaceholder?: string
    showToolbar?: boolean
    showColumnToggle?: boolean
    emptyTitle?: string
    emptyDescription?: string
    class?: string
  }>(),
  {
    mode: 'client',
    page: 1,
    pageSize: 10,
    pageSizeOptions: () => [10, 20, 50, 100, 150],
    loading: false,
    error: null,
    selectable: false,
    bulkActions: () => [],
    filters: () => [],
    searchPlaceholder: 'Search...',
    showToolbar: true,
    showColumnToggle: true,
    emptyTitle: 'No records found',
    emptyDescription: 'Try adjusting your search or filter criteria.',
  },
)

const emit = defineEmits<{
  'query-change': [query: DataTableQueryState]
  'update:page': [page: number]
  'update:pageSize': [pageSize: number]
  retry: []
}>()

const search = ref('')
const filterValues = ref<Record<string, string>>({})
const sortBy = ref<string | undefined>(undefined)
const sortDir = ref<SortDirection | undefined>(undefined)
const internalPage = ref(props.page)
const internalPageSize = ref(props.pageSize)
const hiddenColumns = ref<Set<string>>(new Set())
const selectedIds = ref<Set<string>>(new Set())

watch(
  () => props.page,
  (next) => {
    internalPage.value = next
  },
)

watch(
  () => props.pageSize,
  (next) => {
    internalPageSize.value = next
  },
)

function emitQuery() {
  clearSearchDebounce()
  emit('query-change', {
    page: internalPage.value,
    pageSize: internalPageSize.value,
    search: search.value,
    sortBy: sortBy.value,
    sortDir: sortDir.value,
    filters: { ...filterValues.value },
  })
}

function getCellRawValue(row: TData, col: DataTableColumn<TData>): unknown {
  if (col.accessorFn) return col.accessorFn(row)
  if (col.accessorKey) return (row as Record<string, unknown>)[col.accessorKey]
  return undefined
}

function getCellDisplayValue(row: TData, col: DataTableColumn<TData>): string {
  if (col.cell) return String(col.cell(row))
  const raw = getCellRawValue(row, col)
  return raw === null || raw === undefined ? '' : String(raw)
}

const pageSizeChoices = computed(() =>
  props.pageSizeOptions.includes(internalPageSize.value)
    ? props.pageSizeOptions
    : [internalPageSize.value, ...props.pageSizeOptions],
)

const visibleColumns = computed(() =>
  props.columns.filter((col) => !hiddenColumns.value.has(col.id)),
)

const columnVisibilityOptions = computed<ColumnVisibilityOption[]>(() =>
  props.columns.map((col) => ({
    id: col.id,
    header: col.header,
    visible: !hiddenColumns.value.has(col.id),
    hideable: col.hideable,
    sortable: col.sortable,
  })),
)

const clientFilteredRows = computed(() => {
  if (props.mode === 'server') return props.rows

  let result = [...props.rows]
  const q = search.value.trim().toLowerCase()
  if (q) {
    result = result.filter((row) =>
      props.columns.some((col) => getCellDisplayValue(row, col).toLowerCase().includes(q)),
    )
  }

  for (const [key, val] of Object.entries(filterValues.value)) {
    if (!val) continue
    result = result.filter((row) => {
      const col = props.columns.find((c) => c.id === key || c.accessorKey === key)
      const raw = col ? getCellRawValue(row, col) : (row as Record<string, unknown>)[key]
      return String(raw ?? '').toLowerCase() === val.toLowerCase()
    })
  }

  if (sortBy.value && sortDir.value) {
    const col = props.columns.find((c) => c.id === sortBy.value)
    if (col) {
      const dir = sortDir.value === 'asc' ? 1 : -1
      result.sort((a, b) => {
        const va = getCellRawValue(a, col)
        const vb = getCellRawValue(b, col)
        if (typeof va === 'number' && typeof vb === 'number') {
          return (va - vb) * dir
        }
        return String(va ?? '').localeCompare(String(vb ?? '')) * dir
      })
    }
  }

  return result
})

const totalCount = computed(() =>
  props.mode === 'server' ? (props.total ?? props.rows.length) : clientFilteredRows.value.length,
)

const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / internalPageSize.value)))

watch(totalPages, (tp) => {
  if (props.mode === 'client' && internalPage.value > tp) {
    internalPage.value = tp
    emit('update:page', tp)
  }
})

const displayedRows = computed(() => {
  if (props.mode === 'server') return props.rows
  const start = (internalPage.value - 1) * internalPageSize.value
  return clientFilteredRows.value.slice(start, start + internalPageSize.value)
})

const allPageSelected = computed(() => {
  if (displayedRows.value.length === 0) return false
  return displayedRows.value.every((row) => selectedIds.value.has(props.getRowId(row)))
})

const somePageSelected = computed(() => {
  if (displayedRows.value.length === 0) return false
  const count = displayedRows.value.filter((row) =>
    selectedIds.value.has(props.getRowId(row)),
  ).length
  return count > 0 && count < displayedRows.value.length
})

watch(
  () => props.selectable,
  (enabled) => {
    if (!enabled && selectedIds.value.size > 0) {
      selectedIds.value = new Set()
    }
  },
)

const selectedRowsList = computed(() =>
  (props.mode === 'server' ? props.rows : clientFilteredRows.value).filter((row) =>
    selectedIds.value.has(props.getRowId(row)),
  ),
)

const selectedIdsList = computed(() => selectedRowsList.value.map((row) => props.getRowId(row)))

watch(clientFilteredRows, (visibleRows) => {
  if (props.mode !== 'client' || selectedIds.value.size === 0) return
  const visibleIds = new Set(visibleRows.map((row) => props.getRowId(row)))
  let changed = false
  const next = new Set<string>()
  for (const id of selectedIds.value) {
    if (visibleIds.has(id)) {
      next.add(id)
    } else {
      changed = true
    }
  }
  if (changed) {
    selectedIds.value = next
  }
})

let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null

function clearSearchDebounce() {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer)
    searchDebounceTimer = null
  }
}

function clearSelectionOnServerQuery() {
  if (props.mode === 'server' && selectedIds.value.size > 0) {
    selectedIds.value = new Set()
  }
}

onBeforeUnmount(() => {
  clearSearchDebounce()
})

function toggleSelectAll(checked: boolean | 'indeterminate') {
  const next = new Set(selectedIds.value)
  if (checked === true) {
    for (const row of displayedRows.value) {
      next.add(props.getRowId(row))
    }
  } else {
    for (const row of displayedRows.value) {
      next.delete(props.getRowId(row))
    }
  }
  selectedIds.value = next
}

function toggleSelectRow(row: TData, checked: boolean | 'indeterminate') {
  const id = props.getRowId(row)
  const next = new Set(selectedIds.value)
  if (checked === true) {
    next.add(id)
  } else {
    next.delete(id)
  }
  selectedIds.value = next
}

function toggleSort(col: DataTableColumn<TData>) {
  if (!col.sortable) return
  if (sortBy.value !== col.id) {
    sortBy.value = col.id
    sortDir.value = 'asc'
  } else if (sortDir.value === 'asc') {
    sortDir.value = 'desc'
  } else {
    sortBy.value = undefined
    sortDir.value = undefined
  }
  internalPage.value = 1
  clearSelectionOnServerQuery()
  emit('update:page', 1)
  emitQuery()
}

function onSearchChange(value: string) {
  search.value = value
  internalPage.value = 1
  clearSelectionOnServerQuery()
  emit('update:page', 1)
  if (props.mode === 'server') {
    clearSearchDebounce()
    searchDebounceTimer = setTimeout(() => {
      searchDebounceTimer = null
      emitQuery()
    }, 300)
  } else {
    emitQuery()
  }
}

function onFilterChange(key: string, value: string) {
  const next = { ...filterValues.value }
  if (value === '') {
    delete next[key]
  } else {
    next[key] = value
  }
  filterValues.value = next
  internalPage.value = 1
  clearSelectionOnServerQuery()
  emit('update:page', 1)
  emitQuery()
}

function onResetFilters() {
  clearSearchDebounce()
  search.value = ''
  filterValues.value = {}
  internalPage.value = 1
  clearSelectionOnServerQuery()
  emit('update:page', 1)
  emitQuery()
}

function onPageChange(nextPage: number) {
  internalPage.value = nextPage
  clearSelectionOnServerQuery()
  emit('update:page', nextPage)
  emitQuery()
}

function onPageSizeChange(nextSize: number) {
  internalPageSize.value = nextSize
  internalPage.value = 1
  clearSelectionOnServerQuery()
  emit('update:pageSize', nextSize)
  emit('update:page', 1)
  emitQuery()
}

function sortColumnById(columnId: string) {
  const col = props.columns.find((c) => c.id === columnId)
  if (col) toggleSort(col)
}

function setSort(columnId: string, dir: 'asc' | 'desc') {
  sortBy.value = columnId
  sortDir.value = dir
  internalPage.value = 1
  clearSelectionOnServerQuery()
  emit('update:page', 1)
  emitQuery()
}

function toggleColumn(columnId: string) {
  const next = new Set(hiddenColumns.value)
  if (next.has(columnId)) {
    next.delete(columnId)
  } else {
    if (visibleColumns.value.length <= 1) return
    next.add(columnId)
  }
  hiddenColumns.value = next
}

function clearSelection() {
  selectedIds.value = new Set()
}
</script>

<template>
  <div :class="cn('w-full overflow-hidden rounded-lg border border-border bg-card', props.class)">
    <DataTableToolbar
      v-if="showToolbar"
      :search="search"
      :search-placeholder="searchPlaceholder"
      :filters="filters"
      :filter-values="filterValues"
      :columns="columnVisibilityOptions"
      :show-column-toggle="showColumnToggle"
      :sort-by="sortBy"
      :sort-dir="sortDir"
      @update:search="onSearchChange"
      @update:filter="onFilterChange"
      @reset="onResetFilters"
      @toggle-column="toggleColumn"
      @sort-column="sortColumnById"
      @set-sort="setSort"
    >
      <template v-if="$slots['toolbar-actions']" #actions>
        <slot name="toolbar-actions" />
      </template>
    </DataTableToolbar>

    <div
      v-if="selectable && bulkActions.length > 0 && selectedIdsList.length > 0"
      class="border-b border-border px-4 py-2.5"
    >
      <BulkActions
        :selected-rows="selectedRowsList"
        :selected-ids="selectedIdsList"
        :actions="bulkActions"
        @clear="clearSelection"
      />
    </div>

    <div v-if="error" class="p-4">
      <ErrorState :description="error" @retry="emit('retry')" />
    </div>

    <div v-else-if="loading && displayedRows.length === 0" class="p-4">
      <LoadingState :rows="5" />
    </div>

    <div v-else class="relative">
      <div
        v-if="loading"
        class="border-b border-border bg-muted/40 px-4 py-1.5 text-xs text-muted-foreground"
        role="status"
      >
        Updating results...
      </div>

      <div class="w-full overflow-x-auto">
        <table class="w-full border-collapse text-left text-sm">
          <thead class="border-y border-border bg-[#f9fafb] text-sm font-medium text-foreground">
            <tr>
              <th v-if="selectable" scope="col" class="w-10 px-4 py-2">
                <Checkbox
                  :model-value="allPageSelected ? true : somePageSelected ? 'indeterminate' : false"
                  aria-label="Select all rows on this page"
                  @update:model-value="toggleSelectAll"
                />
              </th>
              <th
                v-for="col in visibleColumns"
                :key="col.id"
                scope="col"
                :aria-sort="
                  sortBy === col.id
                    ? sortDir === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : col.sortable
                      ? 'none'
                      : undefined
                "
                :class="
                  cn(
                    'h-9 px-4 py-2 whitespace-nowrap font-medium',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center',
                    col.widthClass,
                  )
                "
              >
                <button
                  v-if="col.sortable"
                  type="button"
                  :class="
                    cn(
                      'inline-flex cursor-pointer items-center gap-1.5 rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      col.align === 'right' && 'ml-auto',
                    )
                  "
                  @click="toggleSort(col)"
                >
                  <span>{{ col.header }}</span>
                  <ArrowUp
                    v-if="sortBy === col.id && sortDir === 'asc'"
                    class="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  <ArrowDown
                    v-else-if="sortBy === col.id && sortDir === 'desc'"
                    class="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  <ArrowUpDown
                    v-else
                    class="h-3.5 w-3.5 text-muted-foreground/60"
                    aria-hidden="true"
                  />
                </button>
                <span v-else>{{ col.header }}</span>
              </th>
              <th v-if="$slots.actions" scope="col" class="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-border">
            <tr v-if="displayedRows.length === 0">
              <td
                :colspan="visibleColumns.length + (selectable ? 1 : 0) + ($slots.actions ? 1 : 0)"
                class="p-6"
              >
                <EmptyState :title="emptyTitle" :description="emptyDescription">
                  <template v-if="$slots.empty" #actions>
                    <slot name="empty" />
                  </template>
                </EmptyState>
              </td>
            </tr>
            <tr
              v-for="row in displayedRows"
              v-else
              :key="getRowId(row)"
              :data-selected="selectedIds.has(getRowId(row)) ? 'true' : undefined"
              class="transition-colors hover:bg-muted/40 data-[selected=true]:bg-accent/30"
            >
              <td v-if="selectable" class="w-10 px-4 py-3">
                <Checkbox
                  :model-value="selectedIds.has(getRowId(row))"
                  :aria-label="`Select row ${getRowId(row)}`"
                  @update:model-value="toggleSelectRow(row, $event)"
                />
              </td>

              <td
                v-for="col in visibleColumns"
                :key="col.id"
                :class="
                  cn(
                    'px-4 py-3 text-foreground',
                    col.align === 'right' && 'text-right tabular-nums',
                    col.align === 'center' && 'text-center',
                  )
                "
              >
                <slot :name="`cell-${col.id}`" :row="row" :value="getCellRawValue(row, col)">
                  {{ getCellDisplayValue(row, col) }}
                </slot>
              </td>

              <td v-if="$slots.actions" class="px-4 py-2.5 text-right whitespace-nowrap">
                <slot name="actions" :row="row" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="totalCount > 0"
        class="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 text-sm text-muted-foreground"
      >
        <div class="flex flex-wrap items-center gap-3">
          <span>Page {{ internalPage }} of {{ totalPages }}</span>

          <Select
            :model-value="String(internalPageSize)"
            @update:model-value="onPageSizeChange(Number($event))"
          >
            <SelectTrigger
              aria-label="Rows per page"
              class="h-8 w-auto min-w-[108px] gap-2 whitespace-nowrap rounded-lg border-border bg-[#fafafa] px-2.5 text-sm text-foreground"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent class="rounded-lg p-1">
              <SelectItem
                v-for="size in pageSizeChoices"
                :key="size"
                :value="String(size)"
                class="rounded-md px-2 text-sm"
              >
                {{ size }} / page
              </SelectItem>
            </SelectContent>
          </Select>

          <span>Total {{ totalCount }}</span>
        </div>

        <Pagination
          :page="internalPage"
          :total="totalCount"
          :items-per-page="internalPageSize"
          @update:page="onPageChange"
        />
      </div>
    </div>
  </div>
</template>
