<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ChevronDown,
  Download,
  Eye,
  EyeOff,
  List,
  ShoppingBag,
  Trash2,
  UserCheck,
  Users,
} from '@lucide/vue'
import {
  Button,
  DataTable,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  PageHeader,
  StatsOverview,
  StatusBadge,
  useToast,
  type BulkActionItem,
  type DataTableColumn,
  type DataTableFilter,
  type StatOverviewItem,
} from '@flipozo/admin-ui'
import { INITIAL_USERS, type DemoUserRecord } from '@/mocks/data'

const toast = useToast()
const rows = ref<DemoUserRecord[]>([...INITIAL_USERS])
const showStats = ref(false)
const showBulkActions = ref(false)
const statsRange = ref('today')
const menuOpen = ref(false)
let openedByHover = false
let closeTimer: ReturnType<typeof setTimeout> | null = null

function onMenuEnter() {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  if (!menuOpen.value) {
    openedByHover = true
    menuOpen.value = true
  }
}

function onMenuLeave() {
  closeTimer = setTimeout(() => {
    menuOpen.value = false
    openedByHover = false
  }, 120)
}

function onCloseAutoFocus(event: Event) {
  if (openedByHover) {
    event.preventDefault()
  }
}

const statsItems = computed<StatOverviewItem[]>(() => {
  const multiplier =
    statsRange.value === 'all'
      ? 1
      : statsRange.value === 'month'
        ? 0.75
        : statsRange.value === '30d'
          ? 0.6
          : statsRange.value === '7d'
            ? 0.4
            : 0.25
  const total = Math.round(rows.value.length * multiplier)
  const active = Math.round(rows.value.filter((r) => r.status === 'active').length * multiplier)
  const pending = Math.round(rows.value.filter((r) => r.status === 'pending').length * multiplier)
  const admins = Math.round(rows.value.filter((r) => r.role === 'admin').length * multiplier)

  return [
    {
      id: 'all',
      label: 'All Records',
      value: total,
      comparison: 'Same as previous',
      icon: ShoppingBag,
    },
    {
      id: 'active',
      label: 'Active',
      value: active,
      comparison: 'Same as previous',
      icon: UserCheck,
    },
    { id: 'pending', label: 'Pending', value: pending, comparison: 'Same as previous', icon: List },
    { id: 'admins', label: 'Admins', value: admins, comparison: 'Same as previous', icon: Users },
  ]
})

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
    <PageHeader title="DataTable">
      <template #actions>
        <div @mouseenter="onMenuEnter" @mouseleave="onMenuLeave">
          <DropdownMenu v-model:open="menuOpen" :modal="false">
            <DropdownMenuTrigger as-child>
              <Button variant="outline">
                More actions
                <ChevronDown class="h-4 w-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              class="w-48"
              @mouseenter="onMenuEnter"
              @mouseleave="onMenuLeave"
              @close-auto-focus="onCloseAutoFocus"
            >
              <DropdownMenuItem @select="showStats = !showStats">
                <EyeOff v-if="showStats" class="h-4 w-4" aria-hidden="true" />
                <Eye v-else class="h-4 w-4" aria-hidden="true" />
                {{ showStats ? 'Hide Stats' : 'Show Stats' }}
              </DropdownMenuItem>
              <DropdownMenuItem @select="showBulkActions = !showBulkActions">
                <EyeOff v-if="showBulkActions" class="h-4 w-4" aria-hidden="true" />
                <Eye v-else class="h-4 w-4" aria-hidden="true" />
                {{ showBulkActions ? 'Hide Bulk Actions' : 'Show Bulk Actions' }}
              </DropdownMenuItem>
              <DropdownMenuItem @select="toast.info('Exported rows (demo)')">
                <Download class="h-4 w-4" aria-hidden="true" />
                Export
              </DropdownMenuItem>
              <DropdownMenuItem
                class="text-destructive"
                @select="toast.info('Delete demo action triggered')"
              >
                <Trash2 class="h-4 w-4" aria-hidden="true" />
                Delete Test Data
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </template>
    </PageHeader>

    <StatsOverview
      v-if="showStats"
      v-model="statsRange"
      title="Data Stats Overview"
      :items="statsItems"
      report-label="See Full Report"
      @report-click="toast.info('Full report clicked (demo)')"
    />

    <DataTable
      mode="client"
      :columns="columns"
      :rows="rows"
      :get-row-id="(r) => r.id"
      :filters="filters"
      :selectable="showBulkActions"
      :bulk-actions="bulkActions"
      search-placeholder="Search users..."
    >
      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>
    </DataTable>
  </div>
</template>
