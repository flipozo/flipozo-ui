<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  DataTable,
  PageHeader,
  StatusBadge,
  useToast,
  type BulkActionItem,
  type DataTableColumn,
  type DataTableFilter,
} from '@flipozo/admin-ui'
import { INITIAL_USERS, type DemoUserRecord } from '@/mocks/data'

const route = useRoute()
const toast = useToast()

const variant = computed(() => String(route.params.variant || 'basic'))

const titleMap: Record<string, string> = {
  basic: 'Datatables — Basic',
  advanced: 'Datatables — Advanced',
  extensions: 'Datatables — Extensions',
}

const pageTitle = computed(() => titleMap[variant.value] ?? 'Datatables')

const rows = ref<DemoUserRecord[]>([...INITIAL_USERS])

const columns: DataTableColumn<DemoUserRecord>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'email', header: 'Email', accessorKey: 'email', sortable: true },
  { id: 'role', header: 'Role', accessorKey: 'role', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
  { id: 'createdAt', header: 'Created', accessorKey: 'createdAt', sortable: true },
]

const filters: DataTableFilter[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'Active', value: 'active' },
      { label: 'Pending', value: 'pending' },
      { label: 'Inactive', value: 'inactive' },
    ],
  },
  {
    key: 'role',
    label: 'Role',
    options: [
      { label: 'Admin', value: 'admin' },
      { label: 'Editor', value: 'editor' },
      { label: 'Viewer', value: 'viewer' },
    ],
  },
]

const bulkActions: BulkActionItem<DemoUserRecord>[] = [
  {
    id: 'export',
    label: 'Export Selected',
    onAction: (selected) => {
      toast.info(`Exported ${selected.length} rows (demo)`)
    },
  },
  {
    id: 'archive',
    label: 'Archive',
    variant: 'destructive',
    onAction: (selected) => {
      toast.success(`Archived ${selected.length} rows (demo)`)
    },
  },
]
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="pageTitle" />

    <DataTable
      mode="client"
      :columns="columns"
      :rows="rows"
      :get-row-id="(r) => r.id"
      :filters="variant === 'basic' ? [] : filters"
      :selectable="variant === 'extensions'"
      :bulk-actions="variant === 'extensions' ? bulkActions : []"
      search-placeholder="Search users..."
    >
      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>
    </DataTable>
  </div>
</template>
