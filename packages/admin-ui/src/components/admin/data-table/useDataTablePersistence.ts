import { onMounted, watch, type Ref } from 'vue'
import type { DataTableColumn, DataTablePersistedState, SortDirection } from '@/types/table'

const STORAGE_KEY_PREFIX = 'flipozo:datatable:'

export interface UseDataTablePersistenceOptions<TData> {
  storageKey: () => string | undefined
  persistColumns: () => boolean
  persistSort: () => boolean
  columns: () => DataTableColumn<TData>[]
  defaultPageSize: () => number
  pageSizeOptions: () => number[]
  internalPageSize: Ref<number>
  hiddenColumns: Ref<Set<string>>
  sortBy: Ref<string | undefined>
  sortDir: Ref<SortDirection | undefined>
  onRestorePageSize: (pageSize: number) => void
  onQueryDirty: () => void
  onKeyChange: () => void
}

function getFullStorageKey(key?: string): string | null {
  const trimmed = key?.trim()
  return trimmed ? `${STORAGE_KEY_PREFIX}${trimmed}` : null
}

function readPersistedState(key?: string): DataTablePersistedState | null {
  if (typeof window === 'undefined') return null
  const fullKey = getFullStorageKey(key)
  if (!fullKey) return null
  try {
    const raw = window.localStorage.getItem(fullKey)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    return parsed as DataTablePersistedState
  } catch {
    return null
  }
}

export function useDataTablePersistence<TData>(options: UseDataTablePersistenceOptions<TData>) {
  function writePersistedState(patch: Partial<DataTablePersistedState>) {
    if (typeof window === 'undefined') return
    const key = options.storageKey()
    const fullKey = getFullStorageKey(key)
    if (!fullKey) return
    try {
      const current = readPersistedState(key) ?? {}
      const next: DataTablePersistedState = { ...current, ...patch }
      if (patch.sortBy === undefined && 'sortBy' in patch) delete next.sortBy
      if (patch.sortDir === undefined && 'sortDir' in patch) delete next.sortDir
      window.localStorage.setItem(fullKey, JSON.stringify(next))
    } catch {
      // Ignore storage errors (private browsing, quota exceeded, disabled storage)
    }
  }

  function isValidPersistedPageSize(value: unknown): value is number {
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) return false
    const allowed = options.pageSizeOptions()
    if (allowed && allowed.length > 0) {
      return allowed.includes(value)
    }
    return true
  }

  function sanitizeHiddenColumns(ids: unknown): Set<string> {
    if (!Array.isArray(ids)) return new Set()
    const cols = options.columns()
    const hideableIds = new Set(cols.filter((col) => col.hideable !== false).map((col) => col.id))
    const valid = new Set<string>()
    for (const id of ids) {
      if (typeof id === 'string' && hideableIds.has(id)) {
        valid.add(id)
      }
    }
    // Ensure at least one column remains visible
    if (cols.length > 0 && valid.size >= cols.length) {
      const lastValid = Array.from(valid)[valid.size - 1]
      if (lastValid !== undefined) valid.delete(lastValid)
    }
    return valid
  }

  let waitingForColumns = false
  function hydrateFromStorage(key?: string, resetWhenMissing = false, columnsOnly = false) {
    const saved = readPersistedState(key)
    let queryDirty = false

    if (!columnsOnly) {
      if (saved && isValidPersistedPageSize(saved.pageSize)) {
        if (saved.pageSize !== options.internalPageSize.value) {
          options.internalPageSize.value = saved.pageSize
          options.onRestorePageSize(saved.pageSize)
          queryDirty = true
        }
      } else if (resetWhenMissing && options.internalPageSize.value !== options.defaultPageSize()) {
        const fallback = options.defaultPageSize()
        options.internalPageSize.value = fallback
        options.onRestorePageSize(fallback)
        queryDirty = true
      }
    }
    waitingForColumns = options.columns().length === 0 && !!saved
    if (options.persistColumns()) {
      options.hiddenColumns.value = saved ? sanitizeHiddenColumns(saved.hiddenColumns) : new Set()
    }

    if (options.persistSort()) {
      const validSortDir =
        saved?.sortDir === 'asc' || saved?.sortDir === 'desc' ? saved.sortDir : undefined
      const validSortCol =
        saved?.sortBy &&
        typeof saved.sortBy === 'string' &&
        options.columns().some((col) => col.id === saved.sortBy && col.sortable)
          ? saved.sortBy
          : undefined
      if (validSortCol && validSortDir) {
        if (options.sortBy.value !== validSortCol || options.sortDir.value !== validSortDir) {
          options.sortBy.value = validSortCol
          options.sortDir.value = validSortDir
          queryDirty = true
        }
      } else if (
        resetWhenMissing &&
        (options.sortBy.value !== undefined || options.sortDir.value !== undefined)
      ) {
        options.sortBy.value = undefined
        options.sortDir.value = undefined
        queryDirty = true
      }
    }

    if (queryDirty) options.onQueryDirty()
  }

  watch(
    () =>
      JSON.stringify(
        options.columns().map(({ id, sortable, hideable }) => [id, sortable, hideable]),
      ),
    () => {
      if (waitingForColumns && options.columns().length) {
        hydrateFromStorage(options.storageKey(), false, true)
        return
      }
      options.hiddenColumns.value = sanitizeHiddenColumns([...options.hiddenColumns.value])
      if (
        options.sortBy.value &&
        !options.columns().some((c) => c.id === options.sortBy.value && c.sortable)
      ) {
        options.sortBy.value = undefined
        options.sortDir.value = undefined
        options.onQueryDirty()
      }
    },
  )

  function savePageSize(pageSize: number) {
    if (options.storageKey()) {
      writePersistedState({ pageSize })
    }
  }

  function saveHiddenColumns(hidden: Set<string>) {
    if (options.storageKey() && options.persistColumns()) {
      writePersistedState({ hiddenColumns: Array.from(hidden) })
    }
  }

  function saveSort(sortBy?: string, sortDir?: SortDirection) {
    if (options.storageKey() && options.persistSort()) {
      writePersistedState({ sortBy, sortDir: sortBy ? sortDir : undefined })
    }
  }

  onMounted(() => {
    const key = options.storageKey()
    if (key) {
      hydrateFromStorage(key, false)
    }
  })

  watch(options.storageKey, (nextKey, prevKey) => {
    if (getFullStorageKey(nextKey) !== getFullStorageKey(prevKey)) {
      options.onKeyChange()
      hydrateFromStorage(nextKey, true)
    }
  })

  return {
    savePageSize,
    saveHiddenColumns,
    saveSort,
  }
}
