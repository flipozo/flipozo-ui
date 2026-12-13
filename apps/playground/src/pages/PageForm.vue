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
  title: isEdit.value ? 'About Us' : '',
  slug: isEdit.value ? 'about' : '',
  content: isEdit.value ? '<p>Tell your visitors about your company and mission.</p>' : '',
  status: 'draft' as 'draft' | 'published' | 'archived',
  template: 'default',
  seoTitle: '',
  seoDescription: '',
})

function handleSave() {
  if (!form.value.title.trim()) {
    toast.error('Page title is required')
    return
  }
  saving.value = true
  setTimeout(() => {
    saving.value = false
    toast.success(isEdit.value ? 'Page updated (demo)' : 'Page created (demo)')
    router.push('/pages')
  }, 400)
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="handleSave">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="sr-only">{{ isEdit ? 'Edit Page' : 'Add Page' }}</h1>
      <Breadcrumbs
        :items="[{ label: 'Pages', href: '/pages' }, { label: isEdit ? 'Edit Page' : 'Add Page' }]"
      />
      <div class="flex items-center gap-2">
        <Button type="button" variant="outline" @click="router.push('/pages')">Cancel</Button>
        <Button type="submit" shortcut="⌘S" :loading="saving">
          {{ isEdit ? 'Update Page' : 'Publish Page' }}
        </Button>
      </div>
    </div>

    <div class="grid gap-5 lg:grid-cols-3">
      <div class="space-y-5 lg:col-span-2">
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">Page Content</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <FormField v-slot="{ id }" label="Title" required>
              <Input :id="id" v-model="form.title" placeholder="Enter page title" />
            </FormField>

            <FormField v-slot="{ id }" label="Slug">
              <Input :id="id" v-model="form.slug" placeholder="about-us" />
            </FormField>

            <FormField label="Body">
              <TextEditor v-model="form.content" placeholder="Write page content..." />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-base">SEO</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <FormField v-slot="{ id }" label="Meta Title">
              <Input :id="id" v-model="form.seoTitle" placeholder="Search engine title" />
            </FormField>
            <FormField v-slot="{ id }" label="Meta Description">
              <Textarea
                :id="id"
                v-model="form.seoDescription"
                :rows="3"
                placeholder="Brief summary for search results"
              />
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
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField v-slot="{ id }" label="Template">
              <Select v-model="form.template">
                <SelectTrigger :id="id"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="full-width">Full Width</SelectItem>
                  <SelectItem value="landing">Landing Page</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </CardContent>
        </Card>
      </div>
    </div>
  </form>
</template>
