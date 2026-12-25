<script setup lang="ts" generic="TData">
import { computed, ref } from 'vue'
import type {
  BulkActionItem,
  DataTableColumn,
  DataTableFilter,
  DataTableQueryState,
  SortDirection,
} from '@/types/table'
import DataTableToolbar, { type ColumnVisibilityOption } from './DataTableToolbar.vue'
import DataTablePagination from './DataTablePagination.vue'
import BulkActions from '../BulkActions.vue'
import EmptyState from '../EmptyState.vue'
import ErrorState from '../ErrorState.vue'
import LoadingState from '../LoadingState.vue'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/cn'
import { getCellDisplayValue, getCellRawValue, useDataTableQuery } from './useDataTableQuery'
import { useDataTableSelection } from './useDataTableSelection'
import { useDataTablePersistence } from './useDataTablePersistence'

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
    storageKey?: string
    persistColumns?: boolean
    persistSort?: boolean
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
    persistColumns: true,
    persistSort: false,
  },
)

const emit = defineEmits<{
  'query-change': [query: DataTableQueryState]
  'update:page': [page: number]
  'update:pageSize': [pageSize: number]
  retry: []
}>()

const hiddenColumns = ref<Set<string>>(new Set())

let onBeforeServerQuery: () => void = () => {}
let onPersistPageSize: (pageSize: number) => void = () => {}
let onPersistSort: (sortBy?: string, sortDir?: SortDirection) => void = () => {}

const query = useDataTableQuery<TData>({
  rows: () => props.rows,
  columns: () => props.columns,
  mode: () => props.mode,
  total: () => props.total,
  page: () => props.page,
  pageSize: () => props.pageSize,
  pageSizeOptions: () => props.pageSizeOptions,
  onBeforeServerQuery: () => onBeforeServerQuery(),
  onUpdatePage: (page) => emit('update:page', page),
  onUpdatePageSize: (pageSize) => emit('update:pageSize', pageSize),
  onQueryChange: (q) => emit('query-change', q),
  onPersistPageSize: (pageSize) => onPersistPageSize(pageSize),
  onPersistSort: (sortBy, sortDir) => onPersistSort(sortBy, sortDir),
})

const selection = useDataTableSelection<TData>({
  rows: () => props.rows,
  clientFilteredRows: query.clientFilteredRows,
  displayedRows: query.displayedRows,
  getRowId: (row) => props.getRowId(row),
  mode: () => props.mode,
  selectable: () => props.selectable,
})
onBeforeServerQuery = selection.clearSelectionOnServerQuery

const persistence = useDataTablePersistence<TData>({
  storageKey: () => props.storageKey,
  persistColumns: () => props.persistColumns,
  persistSort: () => props.persistSort,
  mode: () => props.mode,
  columns: () => props.columns,
  defaultPageSize: () => props.pageSize,
  pageSizeOptions: () => props.pageSizeOptions,
  internalPage: query.internalPage,
  internalPageSize: query.internalPageSize,
  hiddenColumns,
  sortBy: query.sortBy,
  sortDir: query.sortDir,
  onRestorePageSize: (pageSize) => emit('update:pageSize', pageSize),
  onQueryDirty: query.emitQuery,
})
onPersistPageSize = persistence.savePageSize
onPersistSort = persistence.saveSort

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

function toggleColumn(columnId: string) {
  const next = new Set(hiddenColumns.value)
  if (next.has(columnId)) {
    next.delete(columnId)
  } else {
    if (visibleColumns.value.length <= 1) return
    next.add(columnId)
  }
  hiddenColumns.value = next
  persistence.saveHiddenColumns(next)
}
</script>

<template>
  <div :class="cn('w-full overflow-hidden rounded-lg border border-border bg-card', props.class)">
    <DataTableToolbar
      v-if="showToolbar"
      :search="query.search.value"
      :search-placeholder="searchPlaceholder"
      :filters="filters"
      :filter-values="query.filterValues.value"
      :columns="columnVisibilityOptions"
      :show-column-toggle="showColumnToggle"
      :sort-by="query.sortBy.value"
      :sort-dir="query.sortDir.value"
      @update:search="query.onSearchChange"
      @update:filter="query.onFilterChange"
      @reset="query.onResetFilters"
      @toggle-column="toggleColumn"
      @sort-column="query.sortColumnById"
      @set-sort="query.setSort"
      @clear-sort="query.setSort()"
    >
      <template v-if="$slots['toolbar-actions']" #actions>
        <slot name="toolbar-actions" />
      </template>
    </DataTableToolbar>

    <div
      v-if="selectable && bulkActions.length > 0 && selection.selectedIdsList.value.length > 0"
      class="border-b border-border px-4 py-2.5"
    >
      <BulkActions
        :selected-rows="selection.selectedRowsList.value"
        :selected-ids="selection.selectedIdsList.value"
        :actions="bulkActions"
        @clear="selection.clearSelection"
      />
    </div>

    <div v-if="error" class="p-4">
      <ErrorState :description="error" @retry="emit('retry')" />
    </div>

    <div v-else-if="loading && query.displayedRows.value.length === 0" class="p-4">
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
                  :model-value="
                    selection.allPageSelected.value
                      ? true
                      : selection.somePageSelected.value
                        ? 'indeterminate'
                        : false
                  "
                  aria-label="Select all rows on this page"
                  @update:model-value="selection.toggleSelectAll"
                />
              </th>
              <th
                v-for="col in visibleColumns"
                :key="col.id"
                scope="col"
                :aria-sort="
                  query.sortBy.value === col.id
                    ? query.sortDir.value === 'asc'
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
                <span>{{ col.header }}</span>
              </th>
              <th v-if="$slots.actions" scope="col" class="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-border">
            <tr v-if="query.displayedRows.value.length === 0">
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
              v-for="row in query.displayedRows.value"
              v-else
              :key="getRowId(row)"
              :data-selected="selection.selectedIds.value.has(getRowId(row)) ? 'true' : undefined"
              class="transition-colors hover:bg-muted/40 data-[selected=true]:bg-accent/30"
            >
              <td v-if="selectable" class="w-10 px-4 py-3">
                <Checkbox
                  :model-value="selection.selectedIds.value.has(getRowId(row))"
                  :aria-label="`Select row ${getRowId(row)}`"
                  @update:model-value="selection.toggleSelectRow(row, $event)"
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

      <DataTablePagination
        v-if="query.totalCount.value > 0"
        :page="query.internalPage.value"
        :total-pages="query.totalPages.value"
        :total-count="query.totalCount.value"
        :page-size="query.internalPageSize.value"
        :page-size-choices="query.pageSizeChoices.value"
        @update:page="query.onPageChange"
        @update:page-size="query.onPageSizeChange"
      />
    </div>
  </div>
</template>
