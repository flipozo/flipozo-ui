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

interface DemoPostRecord extends Record<string, unknown> {
  id: string
  title: string
  category: string
  author: string
  status: 'published' | 'draft' | 'scheduled'
  publishedAt: string
}

const router = useRouter()
const toast = useToast()

const posts = ref<DemoPostRecord[]>([
  {
    id: 'post-1',
    title: 'Introducing @flipozo/admin-ui 0.2',
    category: 'Announcements',
    author: 'Admin',
    status: 'published',
    publishedAt: '2026-12-13',
  },
  {
    id: 'post-2',
    title: 'Designing Clean Data Tables for High-Volume Stores',
    category: 'Design',
    author: 'Sarah Chen',
    status: 'published',
    publishedAt: '2026-12-09',
  },
  {
    id: 'post-3',
    title: 'Building Reusable Layout Builders in Vue 3',
    category: 'Engineering',
    author: 'David Park',
    status: 'draft',
    publishedAt: '—',
  },
  {
    id: 'post-4',
    title: 'Holiday Sale Checklist for Store Owners',
    category: 'Guides',
    author: 'Emma Wilson',
    status: 'scheduled',
    publishedAt: '2026-12-20',
  },
])

const columns: DataTableColumn<DemoPostRecord>[] = [
  { id: 'title', header: 'Title', accessorKey: 'title', sortable: true },
  { id: 'slug', header: 'Slug', accessorKey: 'slug' },
  { id: 'category', header: 'Category', accessorKey: 'category', sortable: true },
  { id: 'author', header: 'Author', accessorKey: 'author', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
  { id: 'publishedAt', header: 'Published', accessorKey: 'publishedAt', sortable: true },
  { id: 'actions', header: 'Actions', align: 'right', hideable: false },
]

const filters: DataTableFilter[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'Published', value: 'published' },
      { label: 'Draft', value: 'draft' },
      { label: 'Scheduled', value: 'scheduled' },
    ],
  },
]

function statusVariant(status: DemoPostRecord['status']) {
  if (status === 'published') return 'success'
  if (status === 'scheduled') return 'info'
  return 'warning'
}

function removePost(id: string) {
  posts.value = posts.value.filter((p) => p.id !== id)
  toast.success('Post deleted (demo)')
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader title="Posts">
      <template #actions>
        <Button @click="router.push('/posts/create')"> Add Post </Button>
      </template>
    </PageHeader>

    <DataTable
      :rows="posts"
      :columns="columns"
      :filters="filters"
      :get-row-id="(row) => row.id"
      search-placeholder="Search posts..."
    >
      <template #cell-title="{ row }">
        <button
          type="button"
          class="font-medium text-title hover:text-primary cursor-pointer"
          @click="router.push(`/posts/${row.id}/edit`)"
        >
          {{ row.title }}
        </button>
      </template>

      <template #cell-slug="{ row }">
        <a
          :href="`/${String(row.slug ?? row.id)}`"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <code>/{{ String(row.slug ?? row.id) }}</code>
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
          aria-label="Post actions"
          :items="[
            { label: 'Edit', icon: Pencil, onSelect: () => router.push(`/posts/${row.id}/edit`) },
            {
              label: 'Delete',
              icon: Trash2,
              destructive: true,
              onSelect: () => removePost(row.id),
            },
          ]"
        />
      </template>
    </DataTable>
  </div>
</template>
