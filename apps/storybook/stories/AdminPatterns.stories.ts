import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { Users } from '@lucide/vue'
import {
  Button,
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
  type UploadedFileItem,
} from '@flipozo/admin-ui'
import { DataTable, type DataTableColumn } from '@flipozo/admin-ui/data-table'
import { InstallerShell, InstallerTaskList } from '@flipozo/admin-ui/installer'
import { MediaQuotaBar, MediaUploadDialog } from '@flipozo/admin-ui/media-library'

const meta: Meta = {
  title: 'Admin/Patterns',
  tags: ['autodocs'],
}

export default meta

export const InstallerWithoutSummary: StoryObj = {
  render: () => ({
    components: { InstallerShell, InstallerTaskList },
    template: `
      <InstallerShell
        :steps="[{ id: 'install', title: 'Installation', description: 'Create the workspace' }]"
        :current-step="1"
        :progress="50"
        busy
      >
        <InstallerTaskList class="p-5" :tasks="[
          { id: 'config', label: 'Write configuration', status: 'completed' },
          { id: 'setup', label: 'Create workspace', status: 'running' },
        ]" />
      </InstallerShell>
    `,
  }),
}

export const MediaDestination: StoryObj = {
  render: () => ({
    components: { Button, MediaQuotaBar, MediaUploadDialog },
    setup() {
      const open = ref(false)
      const destination = ref('')
      function selectFolder({ folder }: { folder: string }) {
        destination.value = folder
        open.value = false
      }
      return { open, destination, selectFolder }
    },
    template: `
      <div class="space-y-4">
        <MediaQuotaBar :used-bytes="12582912" :quota-bytes="52428800" />
        <Button @click="open = true">Choose files</Button>
        <MediaUploadDialog v-model:open="open" :folders="['Products', 'Brand']" @upload="selectFolder" />
        <p v-if="destination">Selected destination: {{ destination }}</p>
      </div>
    `,
  }),
}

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
