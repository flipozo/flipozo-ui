import type { Component } from 'vue'

export type SortDirection = 'asc' | 'desc'

export interface DataTablePersistedState {
  pageSize?: number
  hiddenColumns?: string[]
  sortBy?: string
  sortDir?: SortDirection
}

export interface DataTableQueryState {
  page: number
  pageSize: number
  search: string
  sortBy?: string
  sortDir?: SortDirection
  filters: Record<string, string>
}

export interface DataTableColumn<TData> {
  id: string
  header: string
  accessorKey?: keyof TData & string
  accessorFn?: (row: TData) => unknown
  sortable?: boolean
  hideable?: boolean
  align?: 'left' | 'center' | 'right'
  widthClass?: string
  cell?: (row: TData) => string | number
}

export interface DataTableFilterOption {
  label: string
  value: string
}

export interface DataTableFilter {
  key: string
  label: string
  options: DataTableFilterOption[]
  placeholder?: string
}

export interface BulkActionItem<TData> {
  id: string
  label: string
  icon?: Component
  variant?: 'default' | 'destructive'
  disabled?: boolean
  onAction: (selectedRows: TData[], selectedIds: string[]) => void | Promise<void>
}
