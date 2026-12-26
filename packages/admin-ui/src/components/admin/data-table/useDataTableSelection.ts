import { computed, ref, watch, type Ref } from 'vue'

export interface UseDataTableSelectionOptions<TData> {
  page: () => number
  pageSize: () => number
  rows: () => TData[]
  clientFilteredRows: Ref<TData[]>
  displayedRows: Ref<TData[]>
  getRowId: (row: TData) => string
  mode: () => 'client' | 'server'
  selectable: () => boolean
}

export function useDataTableSelection<TData>(options: UseDataTableSelectionOptions<TData>) {
  const selectedIds = ref<Set<string>>(new Set())

  const allPageSelected = computed(() => {
    const displayed = options.displayedRows.value
    if (displayed.length === 0) return false
    return displayed.every((row) => selectedIds.value.has(options.getRowId(row)))
  })

  const somePageSelected = computed(() => {
    const displayed = options.displayedRows.value
    if (displayed.length === 0) return false
    const count = displayed.filter((row) => selectedIds.value.has(options.getRowId(row))).length
    return count > 0 && count < displayed.length
  })

  watch(options.selectable, (enabled) => {
    if (!enabled && selectedIds.value.size > 0) {
      selectedIds.value = new Set()
    }
  })

  const selectedRowsList = computed(() => {
    const source = options.mode() === 'server' ? options.rows() : options.clientFilteredRows.value
    return source.filter((row) => selectedIds.value.has(options.getRowId(row)))
  })

  const selectedIdsList = computed(() => selectedRowsList.value.map((row) => options.getRowId(row)))

  watch([options.page, options.pageSize], clearSelectionOnServerQuery)
  watch(options.mode, clearSelection)

  // A refresh can replace row objects. Retain only IDs still present in the result.
  watch(
    () => (selectedIds.value.size ? options.clientFilteredRows.value.map(options.getRowId) : []),
    (ids) => {
      if (!selectedIds.value.size) return
      const visibleIds = new Set(ids)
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
    },
  )

  function clearSelection() {
    selectedIds.value = new Set()
  }

  function clearSelectionOnServerQuery() {
    if (options.mode() === 'server' && selectedIds.value.size > 0) {
      selectedIds.value = new Set()
    }
  }

  function toggleSelectAll(checked: boolean | 'indeterminate') {
    const next = new Set(selectedIds.value)
    for (const row of options.displayedRows.value) {
      if (checked === true) {
        next.add(options.getRowId(row))
      } else {
        next.delete(options.getRowId(row))
      }
    }
    selectedIds.value = next
  }

  function toggleSelectRow(row: TData, checked: boolean | 'indeterminate') {
    const id = options.getRowId(row)
    const next = new Set(selectedIds.value)
    if (checked === true) {
      next.add(id)
    } else {
      next.delete(id)
    }
    selectedIds.value = next
  }

  return {
    selectedIds,
    allPageSelected,
    somePageSelected,
    selectedRowsList,
    selectedIdsList,
    clearSelection,
    clearSelectionOnServerQuery,
    toggleSelectAll,
    toggleSelectRow,
  }
}
