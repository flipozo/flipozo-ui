import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import type { DataTableColumn, DataTableQueryState, SortDirection } from '@/types/table'

export interface UseDataTableQueryOptions<TData> {
  rows: () => TData[]
  columns: () => DataTableColumn<TData>[]
  mode: () => 'client' | 'server'
  total: () => number | undefined
  page: () => number
  pageSize: () => number
  pageSizeOptions: () => number[]
  onBeforeServerQuery?: () => void
  onUpdatePage: (page: number) => void
  onUpdatePageSize: (pageSize: number) => void
  onQueryChange: (query: DataTableQueryState) => void
  onPersistPageSize?: (pageSize: number) => void
  onPersistSort?: (sortBy?: string, sortDir?: SortDirection) => void
}

export function getCellRawValue<TData>(row: TData, col: DataTableColumn<TData>): unknown {
  if (col.accessorFn) return col.accessorFn(row)
  if (col.accessorKey) return (row as Record<string, unknown>)[col.accessorKey]
  return undefined
}

export function getCellDisplayValue<TData>(row: TData, col: DataTableColumn<TData>): string {
  if (col.cell) return String(col.cell(row))
  const raw = getCellRawValue(row, col)
  return raw === null || raw === undefined ? '' : String(raw)
}

export function useDataTableQuery<TData>(options: UseDataTableQueryOptions<TData>) {
  const search = ref('')
  const filterValues = ref<Record<string, string>>({})
  const sortBy = ref<string | undefined>(undefined)
  const sortDir = ref<SortDirection | undefined>(undefined)
  const internalPage = ref(options.page())
  const internalPageSize = ref(options.pageSize())

  watch(options.page, (next) => {
    internalPage.value = next
  })

  watch(options.pageSize, (next) => {
    internalPageSize.value = next
  })

  let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null

  function clearSearchDebounce() {
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer)
      searchDebounceTimer = null
    }
  }

  onBeforeUnmount(() => {
    clearSearchDebounce()
  })

  function emitQuery() {
    clearSearchDebounce()
    options.onQueryChange({
      page: internalPage.value,
      pageSize: internalPageSize.value,
      search: search.value,
      sortBy: sortBy.value,
      sortDir: sortDir.value,
      filters: { ...filterValues.value },
    })
  }

  const pageSizeChoices = computed(() => {
    const opts = options.pageSizeOptions()
    return opts.includes(internalPageSize.value) ? opts : [internalPageSize.value, ...opts]
  })

  const clientFilteredRows = computed(() => {
    const rows = options.rows()
    if (options.mode() === 'server') return rows

    const cols = options.columns()
    let result = [...rows]
    const q = search.value.trim().toLowerCase()
    if (q) {
      result = result.filter((row) =>
        cols.some((col) => getCellDisplayValue(row, col).toLowerCase().includes(q)),
      )
    }

    for (const [key, val] of Object.entries(filterValues.value)) {
      if (!val) continue
      result = result.filter((row) => {
        const col = cols.find((c) => c.id === key || c.accessorKey === key)
        const raw = col ? getCellRawValue(row, col) : (row as Record<string, unknown>)[key]
        return String(raw ?? '').toLowerCase() === val.toLowerCase()
      })
    }

    if (sortBy.value && sortDir.value) {
      const col = cols.find((c) => c.id === sortBy.value)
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
  }) as Ref<TData[]>

  const totalCount = computed(() =>
    options.mode() === 'server'
      ? (options.total() ?? options.rows().length)
      : clientFilteredRows.value.length,
  )

  const totalPages = computed(() =>
    Math.max(1, Math.ceil(totalCount.value / internalPageSize.value)),
  )

  watch(
    [internalPage, totalPages, options.mode],
    ([page, last, mode]) => {
      if (mode !== 'client') return
      const valid = Number.isFinite(page) ? Math.min(last, Math.max(1, Math.trunc(page))) : 1
      if (page !== valid) {
        internalPage.value = valid
        options.onUpdatePage(valid)
      }
    },
    { immediate: true },
  )

  const displayedRows = computed(() => {
    if (options.mode() === 'server') return options.rows()
    const start = (internalPage.value - 1) * internalPageSize.value
    return clientFilteredRows.value.slice(start, start + internalPageSize.value)
  }) as Ref<TData[]>

  function onRestorePreferences() {
    const pageChanged = internalPage.value !== 1
    internalPage.value = 1
    options.onBeforeServerQuery?.()
    if (pageChanged) options.onUpdatePage(1)
    if (options.mode() === 'server') emitQuery()
  }

  function onSearchChange(value: string) {
    search.value = value
    internalPage.value = 1
    options.onBeforeServerQuery?.()
    options.onUpdatePage(1)
    if (options.mode() === 'server') {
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
    options.onBeforeServerQuery?.()
    options.onUpdatePage(1)
    emitQuery()
  }

  function onResetFilters() {
    clearSearchDebounce()
    search.value = ''
    filterValues.value = {}
    internalPage.value = 1
    options.onBeforeServerQuery?.()
    options.onUpdatePage(1)
    emitQuery()
  }

  function onPageChange(nextPage: number) {
    internalPage.value = nextPage
    options.onBeforeServerQuery?.()
    options.onUpdatePage(nextPage)
    emitQuery()
  }

  function onPageSizeChange(nextSize: number) {
    internalPageSize.value = nextSize
    internalPage.value = 1
    options.onPersistPageSize?.(nextSize)
    options.onBeforeServerQuery?.()
    options.onUpdatePageSize(nextSize)
    options.onUpdatePage(1)
    emitQuery()
  }

  function setSort(columnId?: string, dir?: SortDirection) {
    if (columnId && !options.columns().some((col) => col.id === columnId && col.sortable)) return
    sortBy.value = columnId
    sortDir.value = dir
    options.onPersistSort?.(columnId, columnId ? dir : undefined)
    internalPage.value = 1
    options.onBeforeServerQuery?.()
    options.onUpdatePage(1)
    emitQuery()
  }

  function sortColumnById(columnId: string) {
    if (sortBy.value !== columnId) setSort(columnId, 'asc')
    else if (sortDir.value === 'asc') setSort(columnId, 'desc')
    else setSort()
  }

  return {
    search,
    filterValues,
    sortBy,
    sortDir,
    internalPage,
    internalPageSize,
    pageSizeChoices,
    clientFilteredRows,
    totalCount,
    totalPages,
    displayedRows,
    onRestorePreferences,
    onSearchChange,
    onFilterChange,
    onResetFilters,
    onPageChange,
    onPageSizeChange,
    setSort,
    sortColumnById,
  }
}
