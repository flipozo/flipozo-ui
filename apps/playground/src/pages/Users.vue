<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Pencil, Trash2 } from '@lucide/vue'
import {
  ActionMenu,
  Button,
  ConfirmDialog,
  DataTable,
  EntityCell,
  PageHeader,
  StatusBadge,
  useToast,
  type BulkActionItem,
  type DataTableColumn,
  type DataTableFilter,
} from '@flipozo/admin-ui'
import { mockApi } from '@/services/mock-api'
import type { DemoUserRecord } from '@/mocks/data'

const router = useRouter()
const toast = useToast()

const users = ref<DemoUserRecord[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const deleteDialogOpen = ref(false)
const deletingIds = ref<string[]>([])
const deleting = ref(false)

const columns: DataTableColumn<DemoUserRecord>[] = [
  { id: 'name', header: 'User', accessorKey: 'name', sortable: true },
  { id: 'role', header: 'Role', accessorKey: 'role', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
  { id: 'createdAt', header: 'Created', accessorKey: 'createdAt', sortable: true },
]

const filters: DataTableFilter[] = [
  {
    key: 'role',
    label: 'Roles',
    options: [
      { label: 'Admin', value: 'admin' },
      { label: 'Editor', value: 'editor' },
      { label: 'Viewer', value: 'viewer' },
    ],
  },
  {
    key: 'status',
    label: 'Statuses',
    options: [
      { label: 'Active', value: 'active' },
      { label: 'Pending', value: 'pending' },
      { label: 'Inactive', value: 'inactive' },
    ],
  },
]

const showBulkActions = ref(false)

const bulkActions: BulkActionItem<DemoUserRecord>[] = [
  {
    id: 'bulk-delete',
    label: 'Delete selected',
    icon: Trash2,
    variant: 'destructive',
    onAction: (_rows, ids) => {
      deletingIds.value = ids
      deleteDialogOpen.value = true
    },
  },
]

async function loadUsers() {
  loading.value = true
  error.value = null
  try {
    users.value = await mockApi.listUsers()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load users.'
  } finally {
    loading.value = false
  }
}

function promptDelete(id: string) {
  deletingIds.value = [id]
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await mockApi.deleteUsers(deletingIds.value)
    toast.success('Users removed', `${deletingIds.value.length} user(s) deleted.`)
    deleteDialogOpen.value = false
    await loadUsers()
  } catch (err) {
    toast.error('Delete failed', err instanceof Error ? err.message : 'Unexpected error')
  } finally {
    deleting.value = false
  }
}

onMounted(loadUsers)
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Users">
      <template #actions>
        <ActionMenu
          variant="outline"
          open-on-hover
          :items="[
            {
              label: showBulkActions ? 'Hide Bulk Edit' : 'Bulk Edit',
              onSelect: () => {
                showBulkActions = !showBulkActions
              },
            },
            { label: 'Refresh list', onSelect: () => loadUsers() },
            {
              label: 'Export CSV',
              onSelect: () => toast.info('Export queued', 'Users CSV is being prepared.'),
            },
          ]"
        />
        <Button @click="router.push('/users/new')">New User</Button>
      </template>
    </PageHeader>

    <DataTable
      :rows="users"
      :columns="columns"
      :get-row-id="(row) => row.id"
      mode="client"
      :page-size="10"
      :loading="loading"
      :error="error"
      :selectable="showBulkActions"
      :bulk-actions="bulkActions"
      :filters="filters"
      search-placeholder="Search users..."
      @retry="loadUsers"
    >
      <template #cell-name="{ row }">
        <EntityCell
          :title="row.name"
          :meta="`#${row.id}`"
          :subtitle="row.email"
          :avatar-url="row.avatarUrl"
        />
      </template>

      <template #cell-role="{ value }">
        <span class="capitalize">{{ value }}</span>
      </template>

      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>

      <template #actions="{ row }">
        <ActionMenu
          variant="dots"
          :aria-label="`Actions for ${row.name}`"
          :items="[
            { label: 'Edit', icon: Pencil, onSelect: () => router.push(`/users/${row.id}/edit`) },
            { label: 'Delete', icon: Trash2, destructive: true, onSelect: () => promptDelete(row.id) },
          ]"
        />
      </template>
    </DataTable>

    <ConfirmDialog
      v-model:open="deleteDialogOpen"
      title="Delete user(s)"
      :description="`Are you sure you want to delete ${deletingIds.length} selected user(s)? This action cannot be undone.`"
      confirm-label="Delete"
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>
