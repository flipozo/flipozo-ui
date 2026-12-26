<script setup lang="ts">
import { reactive, watch } from 'vue'
import { Download } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/components/admin'
import { formatFileSize } from '@/lib/formatters'
import MediaPreview from './MediaPreview.vue'
import type { MediaAsset } from './types'

const props = withDefaults(
  defineProps<{
    folderLabels?: ReadonlyMap<string, string>
    saving?: boolean
    error?: string
    open: boolean
    asset: MediaAsset | null
    folders?: string[]
  }>(),
  {
    folders: () => [],
  },
)

const emit = defineEmits<{
  'update:open': [open: boolean]
  update: [patch: Partial<Pick<MediaAsset, 'title' | 'alt' | 'caption' | 'folder'>>]
  delete: [id: string]
  'copy-url': [url: string]
}>()

defineSlots<{
  'asset-actions'?: (props: { asset: MediaAsset }) => unknown
}>()

const draft = reactive({ title: '', alt: '', caption: '', folder: '' })
const fields = ['title', 'alt', 'caption', 'folder'] as const
watch(
  () => {
    const asset = props.asset
    if (!props.open || !asset) return null
    const { id, title, alt, caption, folder } = asset
    return { id, title, alt, caption, folder }
  },
  (asset, previous) => {
    if (!asset) return
    for (const field of fields) {
      if (previous?.id !== asset.id || draft[field] === previous[field]) draft[field] = asset[field]
    }
  },
  { immediate: true },
)

function save() {
  if (!props.asset || props.saving) return
  emit('update', {
    title: draft.title.trim() || props.asset.name,
    alt: draft.alt.trim(),
    caption: draft.caption.trim(),
    folder: draft.folder || props.asset.folder,
  })
}
</script>

<template>
  <Sheet :open="open" @update:open="!saving && emit('update:open', Boolean($event))">
    <SheetContent side="right" class="flex w-full flex-col gap-5 overflow-y-auto sm:max-w-md">
      <template v-if="asset">
        <SheetHeader>
          <SheetTitle>{{ asset.title }}</SheetTitle>
          <SheetDescription>{{ asset.name }}</SheetDescription>
        </SheetHeader>

        <MediaPreview
          :asset="asset"
          variant="inspector"
          class="aspect-video rounded-lg border border-border"
        />

        <div v-if="asset.url || $slots['asset-actions']" class="flex flex-wrap items-center gap-2">
          <Button
            v-if="asset.url"
            as="a"
            :href="asset.url"
            :download="asset.name"
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            size="sm"
          >
            <Download class="size-4" aria-hidden="true" />
            Download
          </Button>
          <slot name="asset-actions" :asset="asset" />
        </div>

        <div class="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/30 p-3 text-xs">
          <div>
            <p class="text-muted-foreground">Type</p>
            <p class="font-medium text-foreground">{{ asset.mime }}</p>
          </div>
          <div>
            <p class="text-muted-foreground">Size</p>
            <p class="font-medium text-foreground tabular-nums">
              {{ formatFileSize(asset.size) }}
            </p>
          </div>
          <div v-if="asset.dimensions">
            <p class="text-muted-foreground">Dimensions</p>
            <p class="font-medium text-foreground tabular-nums">{{ asset.dimensions }}</p>
          </div>
          <div v-if="asset.duration">
            <p class="text-muted-foreground">Duration</p>
            <p class="font-medium text-foreground tabular-nums">{{ asset.duration }}</p>
          </div>
          <div>
            <p class="text-muted-foreground">Uploaded</p>
            <p class="font-medium text-foreground tabular-nums">{{ asset.uploadedAt }}</p>
          </div>
        </div>

        <div class="space-y-4">
          <FormField v-slot="{ id }" label="Title">
            <Input :id="id" v-model="draft.title" :disabled="saving" />
          </FormField>

          <FormField v-if="folders.length > 0" v-slot="{ id }" label="Folder">
            <Select v-model="draft.folder" :disabled="saving">
              <SelectTrigger :id="id">
                <SelectValue placeholder="Select folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="folder in folders" :key="folder" :value="folder">
                  {{ folderLabels?.get(folder) ?? folder }}
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField v-slot="{ id }" label="Alt Text">
            <Input
              :id="id"
              v-model="draft.alt"
              :disabled="saving"
              placeholder="Describe this asset for accessibility"
            />
          </FormField>

          <FormField v-slot="{ id }" label="Caption">
            <Textarea
              :id="id"
              v-model="draft.caption"
              :disabled="saving"
              :rows="3"
              placeholder="Optional caption"
            />
          </FormField>

          <div v-if="asset.url" class="flex items-center gap-2">
            <Input :model-value="asset.url" readonly aria-label="Public URL" />
            <Button variant="outline" @click="emit('copy-url', asset.url)">Copy</Button>
          </div>
        </div>

        <p v-if="error" role="alert" class="text-sm text-destructive">{{ error }}</p>
        <SheetFooter class="mt-auto flex-row justify-between gap-2 border-t border-border pt-4">
          <Button :disabled="saving" variant="destructive" @click="emit('delete', asset.id)"
            >Delete</Button
          >
          <Button shortcut="⌘S" :loading="saving" @click="save">Save</Button>
        </SheetFooter>
      </template>
    </SheetContent>
  </Sheet>
</template>
