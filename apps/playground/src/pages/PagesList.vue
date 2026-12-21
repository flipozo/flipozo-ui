<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ExternalLink, Pencil, Trash2 } from '@lucide/vue'
import {
  ActionMenu,
  Badge,
  Button,
  DataTable,
  PageHeader,
  useToast,
  type DataTableColumn,
  type DataTableFilter,
} from '@flipozo/admin-ui'

interface DemoPageRecord extends Record<string, unknown> {
  id: string
  title: string
  slug: string
  author: string
  status: 'published' | 'draft' | 'archived'
  updatedAt: string
}

const router = useRouter()
const toast = useToast()

const pages = ref<DemoPageRecord[]>([
  {
    id: 'pg-1',
    title: 'Home',
    slug: '/',
    author: 'Admin',
    status: 'published',
    updatedAt: '2026-12-10',
  },
  {
    id: 'pg-2',
    title: 'About Us',
    slug: '/about',
    author: 'Sarah Chen',
    status: 'published',
    updatedAt: '2026-12-08',
  },
  {
    id: 'pg-3',
    title: 'Pricing',
    slug: '/pricing',
    author: 'Admin',
    status: 'draft',
    updatedAt: '2026-12-12',
  },
  {
    id: 'pg-4',
    title: 'Privacy Policy',
    slug: '/privacy-policy',
    author: 'David Park',
    status: 'published',
    updatedAt: '2026-11-29',
  },
  {
    id: 'pg-5',
    title: 'Terms of Service',
    slug: '/terms',
    author: 'David Park',
    status: 'archived',
    updatedAt: '2026-10-15',
  },
])

const columns: DataTableColumn<DemoPageRecord>[] = [
  { id: 'title', header: 'Title', accessorKey: 'title', sortable: true },
  { id: 'slug', header: 'Slug', accessorKey: 'slug' },
  { id: 'author', header: 'Author', accessorKey: 'author', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
  { id: 'updatedAt', header: 'Updated', accessorKey: 'updatedAt', sortable: true },
  { id: 'actions', header: 'Actions', align: 'right', hideable: false },
]

const filters: DataTableFilter[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'Published', value: 'published' },
      { label: 'Draft', value: 'draft' },
      { label: 'Archived', value: 'archived' },
    ],
  },
]

function statusVariant(status: DemoPageRecord['status']) {
  if (status === 'published') return 'success'
  if (status === 'draft') return 'warning'
  return 'info'
}

function removePage(id: string) {
  pages.value = pages.value.filter((p) => p.id !== id)
  toast.success('Page deleted (demo)')
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader title="Pages" description="Manage static and landing pages across your site.">
      <template #actions>
        <Button @click="router.push('/pages/create')"> Add Page </Button>
      </template>
    </PageHeader>

    <DataTable
      :rows="pages"
      :columns="columns"
      :filters="filters"
      :get-row-id="(row) => row.id"
      search-placeholder="Search pages..."
    >
      <template #cell-title="{ row }">
        <button
          type="button"
          class="font-medium text-title hover:text-primary cursor-pointer"
          @click="router.push(`/pages/${row.id}/edit`)"
        >
          {{ row.title }}
        </button>
      </template>

      <template #cell-slug="{ row }">
        <a
          :href="row.slug"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <code>{{ row.slug }}</code>
          <ExternalLink class="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      </template>

      <template #cell-status="{ row }">
        <Badge :variant="statusVariant(row.status)" class="capitalize">
          {{ row.status }}
        </Badge>
      </template>

      <template #cell-actions="{ row }">
        <ActionMenu
          variant="dots"
          aria-label="Page actions"
          :items="[
            { label: 'Edit', icon: Pencil, onSelect: () => router.push(`/pages/${row.id}/edit`) },
            {
              label: 'Delete',
              icon: Trash2,
              destructive: true,
              onSelect: () => removePage(row.id),
            },
          ]"
        />
      </template>
    </DataTable>
  </div>
</template>
