<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Pencil, Plus, Trash2 } from 'lucide-vue-next'
import {
  Button,
  ConfirmDialog,
  DataTable,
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
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'email', header: 'Email', accessorKey: 'email', sortable: true },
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
    <PageHeader
      title="Users"
      description="Manage workspace members, roles, and account statuses."
    >
      <template #actions>
        <Button size="sm" @click="router.push('/users/new')">
          <Plus class="h-4 w-4" aria-hidden="true" />
          New User
        </Button>
      </template>
    </PageHeader>

    <DataTable
      :rows="users"
      :columns="columns"
      :get-row-id="(row) => row.id"
      mode="client"
      :page-size="8"
      :loading="loading"
      :error="error"
      selectable
      :bulk-actions="bulkActions"
      :filters="filters"
      search-placeholder="Search users..."
      @retry="loadUsers"
    >
      <template #cell-role="{ value }">
        <span class="capitalize">{{ value }}</span>
      </template>

      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>

      <template #actions="{ row }">
        <div class="inline-flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            :aria-label="`Edit ${row.name}`"
            @click="router.push(`/users/${row.id}/edit`)"
          >
            <Pencil class="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            :aria-label="`Delete ${row.name}`"
            @click="promptDelete(row.id)"
          >
            <Trash2 class="h-4 w-4 text-destructive" aria-hidden="true" />
          </Button>
        </div>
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
