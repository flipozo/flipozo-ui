<script setup lang="ts">
import { ref, watch } from 'vue'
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
import { MEDIA_CHECKER_CLASS, mediaKindIcon } from './helpers'
import type { MediaAsset } from './types'

const props = withDefaults(
  defineProps<{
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

const editTitle = ref('')
const editAlt = ref('')
const editCaption = ref('')
const editFolder = ref('')
const imageFailed = ref(false)

watch(
  () => [props.open, props.asset] as const,
  ([isOpen, asset]) => {
    if (isOpen && asset) {
      editTitle.value = asset.title
      editAlt.value = asset.alt
      editCaption.value = asset.caption
      editFolder.value = asset.folder
      imageFailed.value = false
    }
  },
  { immediate: true },
)

function save() {
  if (!props.asset) return
  emit('update', {
    title: editTitle.value.trim() || props.asset.name,
    alt: editAlt.value.trim(),
    caption: editCaption.value.trim(),
    folder: editFolder.value || props.asset.folder,
  })
}
</script>

<template>
  <Sheet :open="open" @update:open="emit('update:open', Boolean($event))">
    <SheetContent side="right" class="flex w-full flex-col gap-5 overflow-y-auto sm:max-w-md">
      <template v-if="asset">
        <SheetHeader>
          <SheetTitle>{{ asset.title }}</SheetTitle>
          <SheetDescription>{{ asset.name }}</SheetDescription>
        </SheetHeader>

        <div
          class="flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-border"
          :class="
            asset.kind === 'image' && asset.url && !imageFailed
              ? MEDIA_CHECKER_CLASS
              : ['bg-gradient-to-br', asset.accent ?? 'from-slate-100 to-slate-200']
          "
        >
          <img
            v-if="asset.kind === 'image' && asset.url && !imageFailed"
            :src="asset.url"
            :alt="asset.alt || asset.name"
            class="size-full object-contain p-2"
            @error="imageFailed = true"
          />
          <component
            :is="mediaKindIcon(asset.kind)"
            v-else
            class="size-12 text-muted-foreground"
            aria-hidden="true"
          />
        </div>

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

        <div
          class="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/30 p-3 text-xs"
        >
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
            <Input :id="id" v-model="editTitle" />
          </FormField>

          <FormField v-if="folders.length > 0" label="Folder">
            <Select v-model="editFolder">
              <SelectTrigger>
                <SelectValue placeholder="Select folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="folder in folders" :key="folder" :value="folder">
                  {{ folder }}
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField v-slot="{ id }" label="Alt Text">
            <Input
              :id="id"
              v-model="editAlt"
              placeholder="Describe this asset for accessibility"
            />
          </FormField>

          <FormField v-slot="{ id }" label="Caption">
            <Textarea :id="id" v-model="editCaption" :rows="3" placeholder="Optional caption" />
          </FormField>

          <div v-if="asset.url" class="flex items-center gap-2">
            <Input :model-value="asset.url" readonly aria-label="Public URL" />
            <Button variant="outline" @click="emit('copy-url', asset.url)">Copy</Button>
          </div>
        </div>

        <SheetFooter class="mt-auto flex-row justify-between gap-2 border-t border-border pt-4">
          <Button variant="destructive" @click="emit('delete', asset.id)">Delete</Button>
          <Button shortcut="⌘S" @click="save">Save</Button>
        </SheetFooter>
      </template>
    </SheetContent>
  </Sheet>
</template>
