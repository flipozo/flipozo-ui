import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { Users } from '@lucide/vue'
import {
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  FileUpload,
  FormField,
  FormSection,
  Input,
  LoadingState,
  PageHeader,
  StatsCard,
  StatusBadge,
  type DataTableColumn,
  type UploadedFileItem,
} from '@flipozo/admin-ui'

const meta: Meta = {
  title: 'Admin/Patterns',
  tags: ['autodocs'],
}

export default meta

interface Row {
  id: string
  name: string
  role: string
  status: string
}

const rows: Row[] = [
  { id: '1', name: 'Elena Vance', role: 'Admin', status: 'active' },
  { id: '2', name: 'Marcus Chen', role: 'Editor', status: 'pending' },
  { id: '3', name: 'Noah Kim', role: 'Viewer', status: 'inactive' },
]

const columns: DataTableColumn<Row>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'role', header: 'Role', accessorKey: 'role', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status' },
]

export const HeaderAndStats: StoryObj = {
  render: () => ({
    components: { PageHeader, StatsCard, Button },
    setup() {
      return { Users }
    },
    template: `
      <div class="space-y-6">
        <PageHeader title="Users" description="Manage workspace accounts.">
          <template #actions><Button size="sm">Add User</Button></template>
        </PageHeader>
        <div class="grid gap-4 sm:grid-cols-3">
          <StatsCard title="Total Users" value="1,284" change="+4.2%" trend="up" :icon="Users" />
          <StatsCard title="Pending Invites" value="14" change="-2.0%" trend="down" />
          <StatsCard title="Loading" value="0" loading />
        </div>
      </div>
    `,
  }),
}

export const TableStatesAndUpload: StoryObj = {
  render: () => ({
    components: {
      DataTable,
      StatusBadge,
      FormSection,
      FormField,
      Input,
      FileUpload,
      EmptyState,
      ErrorState,
      LoadingState,
    },
    setup() {
      const files = ref<UploadedFileItem[]>([])
      return { rows, columns, files }
    },
    template: `
      <div class="space-y-8">
        <DataTable :rows="rows" :columns="columns" :get-row-id="(r) => r.id" selectable>
          <template #cell-status="{ row }"><StatusBadge :status="row.status" /></template>
        </DataTable>

        <FormSection title="User Form" description="Accessible form wrapper example." class="max-w-lg">
          <FormField label="Email" required error="Email is required">
            <template #default="{ id, invalid, describedBy }">
              <Input :id="id" :invalid="invalid" :aria-describedby="describedBy" />
            </template>
          </FormField>
          <FileUpload v-model="files" />
        </FormSection>

        <div class="grid gap-4 md:grid-cols-3">
          <EmptyState />
          <ErrorState />
          <LoadingState :rows="3" />
        </div>
      </div>
    `,
  }),
}
