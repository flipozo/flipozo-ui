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
  PublishingCard,
  SeoCard,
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
  status: 'draft',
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

    <EditorLayout>
      <Card>
        <CardContent class="space-y-4 pt-5">
          <FormField v-slot="{ id }" label="Title" required>
            <Input :id="id" v-model="form.title" placeholder="Enter page title" />
          </FormField>

          <FormField label="Body">
            <TextEditor v-model="form.content" placeholder="Write page content..." />
          </FormField>
        </CardContent>
      </Card>

      <template #sidebar>
        <PublishingCard
          v-model:status="form.status"
          v-model:slug="form.slug"
          slug-placeholder="about-us"
          base-url="https://example.com"
          view-label="View Page"
          @copy-url="toast.success('Success', 'Permalink copied to clipboard')"
        />

        <SeoCard
          v-model:meta-title="form.seoTitle"
          v-model:meta-description="form.seoDescription"
        />
      </template>
    </EditorLayout>
  </form>
</template>
