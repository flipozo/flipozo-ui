<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronsUpDown, Copy, ExternalLink, Info } from '@lucide/vue'
import {
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  FormField,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RadioGroup,
  RadioGroupItem,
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

const statusLabels: Record<string, string> = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  private: 'Private',
  published: 'Publish',
}

function copyPermalink() {
  const url = `https://example.com/${form.value.slug || ''}`
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    void navigator.clipboard.writeText(url)
  }
  toast.success('Success', 'Permalink copied to clipboard')
}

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
          <CardContent class="space-y-4 pt-5">
            <FormField v-slot="{ id }" label="Title" required>
              <Input :id="id" v-model="form.title" placeholder="Enter page title" />
            </FormField>

            <FormField label="Body">
              <TextEditor v-model="form.content" placeholder="Write page content..." />
            </FormField>
          </CardContent>
        </Card>
      </div>

      <div class="space-y-5">
        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-sm font-medium">Publishing</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <div class="flex items-center justify-between gap-2">
              <span
                class="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground"
              >
                Status
                <Info class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </span>
              <Popover>
                <PopoverTrigger as-child>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
                  >
                    <span>{{ statusLabels[form.status] ?? 'Draft' }}</span>
                    <ChevronsUpDown class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" class="w-64 p-4">
                  <RadioGroup v-model="form.status" class="flex flex-col gap-3">
                    <label
                      class="flex items-center gap-2.5 text-sm font-medium text-foreground cursor-pointer"
                    >
                      <RadioGroupItem value="draft" />
                      Draft
                    </label>
                    <label
                      class="flex items-center gap-2.5 text-sm font-medium text-foreground cursor-pointer"
                    >
                      <RadioGroupItem value="scheduled" />
                      Scheduled
                    </label>
                    <label
                      class="flex items-center gap-2.5 text-sm font-medium text-foreground cursor-pointer"
                    >
                      <RadioGroupItem value="private" />
                      Private
                    </label>
                    <label
                      class="flex items-center gap-2.5 text-sm font-medium text-foreground cursor-pointer"
                    >
                      <RadioGroupItem value="published" />
                      Publish
                    </label>
                  </RadioGroup>
                </PopoverContent>
              </Popover>
            </div>

            <div class="flex items-center justify-between gap-2">
              <a
                :href="`/${form.slug}`"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground"
              >
                URL Slug
                <ExternalLink class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </a>

              <Popover>
                <PopoverTrigger as-child>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
                  >
                    <span class="max-w-[140px] truncate">{{ form.slug || 'set-slug' }}</span>
                    <ChevronsUpDown class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" class="w-72 p-4">
                  <div class="space-y-3">
                    <p class="text-sm font-semibold text-foreground">URL</p>
                    <div class="space-y-1.5">
                      <label
                        class="inline-flex items-center gap-1.5 text-xs font-medium text-foreground"
                      >
                        Permalink
                        <Info class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      </label>
                      <Input v-model="form.slug" placeholder="about-us" />
                    </div>
                    <div class="space-y-1">
                      <p class="text-xs font-medium text-foreground">View Page</p>
                      <div class="flex items-center justify-between gap-2">
                        <a
                          :href="`/${form.slug}`"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="truncate text-xs text-muted-foreground underline hover:text-foreground"
                        >
                          https://example.com/{{ form.slug }}
                        </a>
                        <button
                          type="button"
                          aria-label="Copy permalink"
                          class="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                          @click="copyPermalink"
                        >
                          <Copy class="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-sm font-medium">SEO</CardTitle>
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
    </div>
  </form>
</template>
