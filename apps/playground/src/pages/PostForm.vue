<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ChevronDown,
  ChevronsUpDown,
  Copy,
  ExternalLink,
  ImagePlus,
  Info,
  Plus,
  X,
} from '@lucide/vue'
import {
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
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
  title: isEdit.value ? 'Introducing @flipozo/admin-ui 0.2' : '',
  slug: isEdit.value ? 'introducing-flipozo-admin-ui-0-2' : '',
  excerpt: '',
  content: isEdit.value ? '<p>Highlights from the latest release.</p>' : '',
  status: 'draft' as 'draft' | 'published' | 'scheduled',
  category: 'announcements',
  tags: 'vue, release',
})

const statusLabels: Record<string, string> = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  private: 'Private',
  published: 'Publish',
}

const categoryOptions = ['Announcements', 'Design', 'Engineering', 'Guides']
const selectedCategories = ref<string[]>(['Announcements'])

function toggleCategory(cat: string) {
  if (selectedCategories.value.includes(cat)) {
    selectedCategories.value = selectedCategories.value.filter((c) => c !== cat)
  } else {
    selectedCategories.value = [...selectedCategories.value, cat]
  }
}

const featuredImage = ref<string | null>(null)
const mediaInputRef = ref<HTMLInputElement | null>(null)

function onMediaSelected(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  featuredImage.value = URL.createObjectURL(file)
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
                      <Input v-model="form.slug" placeholder="post-slug" />
                    </div>
                    <div class="space-y-1">
                      <p class="text-xs font-medium text-foreground">View Post</p>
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
            <CardTitle class="text-sm font-medium">Media</CardTitle>
          </CardHeader>
          <CardContent class="pt-5">
            <input
              ref="mediaInputRef"
              type="file"
              accept="image/*"
              class="hidden"
              @change="onMediaSelected"
            />
            <div
              v-if="featuredImage"
              class="relative overflow-hidden rounded-lg border border-border"
            >
              <img :src="featuredImage" alt="Featured image" class="h-36 w-full object-cover" />
              <button
                type="button"
                aria-label="Remove featured image"
                class="absolute right-2 top-2 rounded-full bg-card/90 p-1 text-foreground shadow-sm hover:bg-card cursor-pointer"
                @click="featuredImage = null"
              >
                <X class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <button
              v-else
              type="button"
              class="inline-flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground cursor-pointer"
              @click="mediaInputRef?.click()"
            >
              <ImagePlus class="h-4 w-4" aria-hidden="true" />
              Add Media
            </button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="border-b border-border/70 pb-3.5">
            <CardTitle class="text-sm font-medium">Post Taxonomies</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4 pt-5">
            <div class="space-y-2">
              <label class="text-sm font-medium text-foreground">Categories</label>
              <Popover>
                <PopoverTrigger as-child>
                  <button
                    type="button"
                    class="flex h-9 w-full items-center justify-between rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground cursor-pointer"
                  >
                    <span :class="selectedCategories.length === 0 && 'text-muted-foreground'">
                      {{ selectedCategories.length > 0 ? selectedCategories.join(', ') : 'Select' }}
                    </span>
                    <ChevronDown class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" class="w-(--reka-popover-trigger-width) p-3">
                  <div class="flex flex-col gap-2.5">
                    <label
                      v-for="cat in categoryOptions"
                      :key="cat"
                      class="flex items-center gap-2.5 text-sm font-medium text-foreground cursor-pointer"
                    >
                      <Checkbox
                        :model-value="selectedCategories.includes(cat)"
                        @update:model-value="toggleCategory(cat)"
                      />
                      {{ cat }}
                    </label>
                  </div>
                </PopoverContent>
              </Popover>
              <div class="flex justify-end">
                <button
                  type="button"
                  class="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-primary cursor-pointer"
                  @click="toast.info('Add Category clicked')"
                >
                  <Plus class="h-3.5 w-3.5" aria-hidden="true" />
                  Add Category
                </button>
              </div>
            </div>

            <FormField v-slot="{ id }" label="Tags" hint="Comma-separated tags">
              <Input :id="id" v-model="form.tags" placeholder="vue, tailwind, ui" />
            </FormField>
          </CardContent>
        </Card>
      </div>
    </div>
  </form>
</template>
