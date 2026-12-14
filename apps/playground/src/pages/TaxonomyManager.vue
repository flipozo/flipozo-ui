<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ExternalLink, Plus, Trash2 } from '@lucide/vue'
import {
  ActionMenu,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataTable,
  FormField,
  Input,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  useToast,
  type DataTableColumn,
} from '@flipozo/admin-ui'

const props = defineProps<{
  kind: 'categories' | 'tags'
}>()

interface TermRecord extends Record<string, unknown> {
  id: string
  name: string
  slug: string
  description: string
  count: number
}

const toast = useToast()

const initialData: Record<'categories' | 'tags', TermRecord[]> = {
  categories: [
    {
      id: 'cat-1',
      name: 'Announcements',
      slug: 'announcements',
      description: 'Product updates and release notes.',
      count: 6,
    },
    {
      id: 'cat-2',
      name: 'Design',
      slug: 'design',
      description: 'UI patterns and design system guidance.',
      count: 4,
    },
    {
      id: 'cat-3',
      name: 'Engineering',
      slug: 'engineering',
      description: 'Architecture and technical deep dives.',
      count: 9,
    },
    {
      id: 'cat-4',
      name: 'Guides',
      slug: 'guides',
      description: 'Step-by-step tutorials for store owners.',
      count: 5,
    },
  ],
  tags: [
    { id: 'tag-1', name: 'Vue 3', slug: 'vue-3', description: '', count: 8 },
    { id: 'tag-2', name: 'Tailwind CSS', slug: 'tailwind-css', description: '', count: 5 },
    { id: 'tag-3', name: 'Release', slug: 'release', description: '', count: 4 },
    { id: 'tag-4', name: 'Accessibility', slug: 'accessibility', description: '', count: 3 },
  ],
}

const rows = ref<TermRecord[]>([...initialData[props.kind]])
const name = ref('')
const slug = ref('')
const description = ref('')

watch(
  () => props.kind,
  (next) => {
    rows.value = [...initialData[next]]
    name.value = ''
    slug.value = ''
    description.value = ''
  },
)

const isCategories = computed(() => props.kind === 'categories')
const singular = computed(() => (isCategories.value ? 'Category' : 'Tag'))
const plural = computed(() => (isCategories.value ? 'Categories' : 'Tags'))

const columns: DataTableColumn<TermRecord>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'slug', header: 'Slug', accessorKey: 'slug' },
  { id: 'count', header: 'Posts', accessorKey: 'count', sortable: true, align: 'right' },
  { id: 'actions', header: 'Actions', align: 'right', hideable: false },
]

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function handleAdd() {
  const trimmed = name.value.trim()
  if (!trimmed) {
    toast.error(`${singular.value} name is required`)
    return
  }
  rows.value.unshift({
    id: `${props.kind}-${Date.now()}`,
    name: trimmed,
    slug: slug.value.trim() || slugify(trimmed),
    description: description.value.trim(),
    count: 0,
  })
  name.value = ''
  slug.value = ''
  description.value = ''
  toast.success(`${singular.value} added (demo)`)
}

function removeRow(id: string) {
  rows.value = rows.value.filter((r) => r.id !== id)
  toast.success(`${singular.value} deleted (demo)`)
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader :title="plural" />

    <div class="grid gap-5 lg:grid-cols-3">
      <Card>
        <CardHeader class="border-b border-border/70 pb-3.5">
          <CardTitle class="text-base">Add {{ singular }}</CardTitle>
        </CardHeader>
        <CardContent class="pt-5">
          <form class="space-y-4" @submit.prevent="handleAdd">
            <FormField v-slot="{ id }" label="Name" required>
              <Input
                :id="id"
                v-model="name"
                :placeholder="`Enter ${singular.toLowerCase()} name`"
              />
            </FormField>

            <FormField v-slot="{ id }" label="Slug" hint="Leave blank to generate automatically">
              <Input :id="id" v-model="slug" placeholder="example-slug" />
            </FormField>

            <FormField v-if="kind === 'categories'" v-slot="{ id }" label="Parent Category">
              <Select default-value="none">
                <SelectTrigger :id="id"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem v-for="term in rows" :key="term.id" :value="term.id">
                    {{ term.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField v-slot="{ id }" label="Description">
              <Textarea
                :id="id"
                v-model="description"
                :rows="3"
                placeholder="Optional description"
              />
            </FormField>

            <Button type="submit" class="w-full">
              Add {{ singular }}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div class="lg:col-span-2">
        <DataTable
          :rows="rows"
          :columns="columns"
          :get-row-id="(row) => row.id"
          selectable
          :search-placeholder="`Search ${plural.toLowerCase()}...`"
        >
          <template #cell-name="{ row }">
            <div>
              <p class="font-medium text-title">{{ row.name }}</p>
              <p v-if="row.description" class="text-xs text-muted-foreground">
                {{ row.description }}
              </p>
            </div>
          </template>

          <template #cell-slug="{ row }">
            <a
              :href="`/${row.slug}`"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <code>/{{ row.slug }}</code>
              <ExternalLink class="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          </template>

          <template #cell-count="{ row }">
            <Badge variant="info">{{ row.count }}</Badge>
          </template>

          <template #cell-actions="{ row }">
            <ActionMenu
              variant="dots"
              :aria-label="`Actions for ${row.name}`"
              :items="[
                {
                  label: 'Delete',
                  icon: Trash2,
                  destructive: true,
                  onSelect: () => removeRow(row.id),
                },
              ]"
            />
          </template>
        </DataTable>
      </div>
    </div>
  </div>
</template>
