<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  FormField,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  TextEditor,
  useToast,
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
  status: 'draft' as 'draft' | 'published' | 'scheduled',
  category: 'announcements',
  tags: 'vue, release',
})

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

    <div class="grid gap-5 lg:grid-cols-3">
      <div class="space-y-5 lg:col-span-2">
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Post Content</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <FormField v-slot="{ id }" label="Title" required>
              <Input :id="id" v-model="form.title" placeholder="Enter post title" />
            </FormField>

            <FormField v-slot="{ id }" label="Slug">
              <Input :id="id" v-model="form.slug" placeholder="post-url-slug" />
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
      </div>

      <div class="space-y-5">
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Publish Settings</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <FormField v-slot="{ id }" label="Status">
              <Select v-model="form.status">
                <SelectTrigger :id="id"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField v-slot="{ id }" label="Category">
              <Select v-model="form.category">
                <SelectTrigger :id="id"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="announcements">Announcements</SelectItem>
                  <SelectItem value="design">Design</SelectItem>
                  <SelectItem value="engineering">Engineering</SelectItem>
                  <SelectItem value="guides">Guides</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField v-slot="{ id }" label="Tags" hint="Comma-separated tags">
              <Input :id="id" v-model="form.tags" placeholder="vue, tailwind, ui" />
            </FormField>
          </CardContent>
        </Card>
      </div>
    </div>
  </form>
</template>
