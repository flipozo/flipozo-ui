<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Pencil, Trash2 } from '@lucide/vue'
import {
  Badge,
  Button,
  DataTable,
  PageHeader,
  useToast,
  type DataTableColumn,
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
  { id: 'category', header: 'Category', accessorKey: 'category', sortable: true },
  { id: 'author', header: 'Author', accessorKey: 'author', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
  { id: 'publishedAt', header: 'Published', accessorKey: 'publishedAt', sortable: true },
  { id: 'actions', header: 'Actions', align: 'right', hideable: false },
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
    <PageHeader title="Posts" description="Write, schedule, and organize blog articles.">
      <template #actions>
        <Button @click="router.push('/posts/create')">
          <Plus class="h-4 w-4" aria-hidden="true" />
          Add Post
        </Button>
      </template>
    </PageHeader>

    <DataTable
      :rows="posts"
      :columns="columns"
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

      <template #cell-status="{ row }">
        <Badge :variant="statusVariant(row.status)" class="capitalize">
          {{ row.status }}
        </Badge>
      </template>

      <template #cell-actions="{ row }">
        <div class="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Edit post"
            @click="router.push(`/posts/${row.id}/edit`)"
          >
            <Pencil class="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Delete post" @click="removePost(row.id)">
            <Trash2 class="h-4 w-4 text-destructive" aria-hidden="true" />
          </Button>
        </div>
      </template>
    </DataTable>
  </div>
</template>
