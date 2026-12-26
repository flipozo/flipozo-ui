<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  EditorLayout,
  FormField,
  Input,
  MediaCard,
  PublishingCard,
  TaxonomyCard,
  Textarea,
  TextEditor,
  useToast,
  type TaxonomyGroup,
} from '@flipozo/admin-ui'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const isEdit = computed(() => Boolean(route.params.id))
const saving = ref(false)

const form = ref({
  title: isEdit.value ? 'Introducing @flipozo/admin-ui 0.2' : '',
  slug: isEdit.value ? 'introducing-flipozo-admin-ui-0-2' : '',
  excerpt: '',
  content: isEdit.value ? '<p>Highlights from the latest release.</p>' : '',
  status: 'draft',
  tags: 'vue, release',
})

const categoryOptions = ref(['Announcements', 'Design', 'Engineering', 'Guides'])
const selectedCategories = ref<string[]>(['Announcements'])
const featuredMedia = ref<string[]>([])

const taxonomyGroups = computed<TaxonomyGroup[]>(() => [
  {
    key: 'categories',
    label: 'Categories',
    options: categoryOptions.value,
    selected: selectedCategories.value,
    addLabel: 'Add Category',
  },
])

function handleToggleTaxonomy(groupKey: string, value: string) {
  if (groupKey !== 'categories') return
  selectedCategories.value = selectedCategories.value.includes(value)
    ? selectedCategories.value.filter((c) => c !== value)
    : [...selectedCategories.value, value]
}

function handleCreateTerm(groupKey: string, value: string) {
  if (groupKey !== 'categories') return
  if (!categoryOptions.value.includes(value)) {
    categoryOptions.value.push(value)
  }
  if (!selectedCategories.value.includes(value)) {
    selectedCategories.value = [...selectedCategories.value, value]
  }
}

function handleSave() {
  if (!form.value.title.trim()) {
    toast.error('Post title is required')
    return
  }
  saving.value = true
  setTimeout(() => {
    saving.value = false
    toast.success(isEdit.value ? 'Post updated (demo)' : 'Post created (demo)')
    router.push('/posts')
  }, 400)
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="handleSave">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="sr-only">{{ isEdit ? 'Edit Post' : 'Add Post' }}</h1>
      <Breadcrumbs
        :items="[{ label: 'Posts', href: '/posts' }, { label: isEdit ? 'Edit Post' : 'Add Post' }]"
      />
      <div class="flex items-center gap-2">
        <Button type="button" variant="outline" @click="router.push('/posts')">Cancel</Button>
        <Button type="submit" shortcut="⌘S" :loading="saving">
          {{ isEdit ? 'Update Post' : 'Publish Post' }}
        </Button>
      </div>
    </div>

    <EditorLayout>
      <Card>
        <CardContent class="space-y-4 pt-5">
          <FormField v-slot="{ id }" label="Title" required>
            <Input :id="id" v-model="form.title" placeholder="Enter post title" />
          </FormField>

          <FormField v-slot="{ id }" label="Excerpt">
            <Textarea
              :id="id"
              v-model="form.excerpt"
              :rows="2"
              placeholder="Short summary shown in post listings"
            />
          </FormField>

          <FormField label="Body">
            <TextEditor v-model="form.content" placeholder="Write your article..." />
          </FormField>
        </CardContent>
      </Card>

      <template #sidebar>
        <PublishingCard
          v-model:status="form.status"
          v-model:slug="form.slug"
          slug-placeholder="post-slug"
          base-url="https://example.com"
          view-label="View Post"
          @copy-url="toast.success('Success', 'Permalink copied to clipboard')"
        />

        <MediaCard v-model="featuredMedia" />

        <TaxonomyCard
          title="Post Taxonomies"
          :groups="taxonomyGroups"
          @toggle="handleToggleTaxonomy"
          @create-term="handleCreateTerm"
        >
          <template #extra>
            <FormField v-slot="{ id }" label="Tags" hint="Comma-separated tags">
              <Input :id="id" v-model="form.tags" placeholder="vue, tailwind, ui" />
            </FormField>
          </template>
        </TaxonomyCard>
      </template>
    </EditorLayout>
  </form>
</template>
