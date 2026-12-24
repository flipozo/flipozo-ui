<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, ref, watch } from 'vue'
import {
  Copy,
  Download,
  FileAudio,
  FileText,
  FileVideo,
  Folder,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Search,
  Trash2,
} from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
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
import { useToast } from '@/composables/useToast'
import { formatFileSize } from '@/lib/formatters'
import {
  ConfirmDialog,
  EmptyState,
  FileUpload,
  FormField,
  PageHeader,
  type UploadedFileItem,
} from '@/components/admin'

export type MediaKind = 'image' | 'video' | 'document' | 'audio'

export interface MediaAsset {
  id: string
  name: string
  title: string
  kind: MediaKind
  mime: string
  size: number
  dimensions?: string
  duration?: string
  folder: string
  alt: string
  caption: string
  url: string
  uploadedAt: string
  accent?: string
}

const props = withDefaults(
  defineProps<{
    modelValue: MediaAsset[]
    folders?: string[]
    title?: string
    quotaBytes?: number
    uploading?: boolean
  }>(),
  {
    folders: () => ['Brand', 'Marketing', 'Products', 'System'],
    title: 'Media Library',
    quotaBytes: 100 * 1024 * 1024,
    uploading: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [assets: MediaAsset[]]
  'update:folders': [folders: string[]]
  createFolder: [name: string]
  deleteAssets: [ids: string[]]
  upload: [files: File[]]
}>()

defineSlots<{
  'asset-actions'?: (props: { asset: MediaAsset }) => unknown
}>()

const instance = getCurrentInstance()
const toast = useToast()

const failedIds = ref<Set<string>>(new Set())

function markImageFailed(id: string) {
  const next = new Set(failedIds.value)
  next.add(id)
  failedIds.value = next
}

watch(
  () => props.modelValue,
  () => {
    if (failedIds.value.size > 0) {
      failedIds.value = new Set()
    }
  },
)

watch(
  () => props.uploading,
  (isUploading, wasUploading) => {
    if (wasUploading && !isUploading && uploadDialogOpen.value) {
      pendingUploads.value = []
      uploadDialogOpen.value = false
    }
  },
)

const localCustomFolders = ref<string[]>([...props.folders])

const kindFilter = ref<'all' | MediaKind>('all')
const folderFilter = ref('all')
const searchQuery = ref('')
const viewMode = ref<'grid' | 'list'>('grid')
const selectedIds = ref<string[]>([])

const activeAsset = ref<MediaAsset | null>(null)
const inspectorOpen = ref(false)
const editTitle = ref('')
const editAlt = ref('')
const editCaption = ref('')
const editFolder = ref('Marketing')

const uploadDialogOpen = ref(false)
const pendingUploads = ref<UploadedFileItem[]>([])

const folderDialogOpen = ref(false)
const newFolderName = ref('')
const folderError = ref('')

const deleteDialogOpen = ref(false)
const deleteTargetIds = ref<string[]>([])

const folderList = computed(() => {
  const set = new Set([
    ...props.folders,
    ...localCustomFolders.value,
    ...props.modelValue.map((a) => a.folder),
  ])
  return ['all', ...Array.from(set).sort()]
})

const folderOptions = computed(() => folderList.value.filter((f) => f !== 'all'))

const kindCounts = computed(() => ({
  all: props.modelValue.length,
  image: props.modelValue.filter((a) => a.kind === 'image').length,
  video: props.modelValue.filter((a) => a.kind === 'video').length,
  document: props.modelValue.filter((a) => a.kind === 'document').length,
  audio: props.modelValue.filter((a) => a.kind === 'audio').length,
}))

const filteredAssets = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return props.modelValue.filter((asset) => {
    if (kindFilter.value !== 'all' && asset.kind !== kindFilter.value) return false
    if (folderFilter.value !== 'all' && asset.folder !== folderFilter.value) return false
    if (q) {
      const hay = `${asset.name} ${asset.title} ${asset.folder} ${asset.alt}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const totalUsedBytes = computed(() => props.modelValue.reduce((sum, a) => sum + a.size, 0))
const storagePercent = computed(() =>
  props.quotaBytes > 0
    ? Math.min(100, Math.round((totalUsedBytes.value / props.quotaBytes) * 100))
    : 0,
)

function kindIcon(kind: MediaKind) {
  if (kind === 'image') return ImageIcon
  if (kind === 'video') return FileVideo
  if (kind === 'audio') return FileAudio
  return FileText
}

function isSelected(id: string): boolean {
  return selectedIds.value.includes(id)
}

function toggleSelect(id: string, checked: boolean) {
  if (checked) {
    if (!selectedIds.value.includes(id)) selectedIds.value.push(id)
  } else {
    selectedIds.value = selectedIds.value.filter((item) => item !== id)
  }
}

function openInspector(asset: MediaAsset) {
  activeAsset.value = asset
  editTitle.value = asset.title
  editAlt.value = asset.alt
  editCaption.value = asset.caption
  editFolder.value = asset.folder
  inspectorOpen.value = true
}

function saveInspector() {
  if (!activeAsset.value) return
  const targetId = activeAsset.value.id
  const updated = props.modelValue.map((a) =>
    a.id === targetId
      ? {
          ...a,
          title: editTitle.value.trim() || a.name,
          alt: editAlt.value.trim(),
          caption: editCaption.value.trim(),
          folder: editFolder.value,
        }
      : a,
  )
  emit('update:modelValue', updated)
  toast.success('Asset updated', `Saved metadata for ${activeAsset.value.name}.`)
  inspectorOpen.value = false
}

async function copyAssetUrl(url: string) {
  try {
    await navigator.clipboard.writeText(url)
    toast.success('URL copied', 'Asset link copied to clipboard.')
  } catch {
    toast.info('Asset URL', url)
  }
}

function requestDelete(ids: string[]) {
  deleteTargetIds.value = ids
  deleteDialogOpen.value = true
}

function confirmDelete() {
  const toRemove = new Set(deleteTargetIds.value)
  emit(
    'update:modelValue',
    props.modelValue.filter((a) => !toRemove.has(a.id)),
  )
  emit('deleteAssets', Array.from(toRemove))
  selectedIds.value = selectedIds.value.filter((id) => !toRemove.has(id))
  if (activeAsset.value && toRemove.has(activeAsset.value.id)) {
    activeAsset.value = null
    inspectorOpen.value = false
  }
  toast.success(
    'Deleted',
    `Removed ${toRemove.size} media ${toRemove.size === 1 ? 'asset' : 'assets'}.`,
  )
  deleteTargetIds.value = []
}

function detectKind(mime: string, name: string): MediaKind {
  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(name)) return 'image'
  if (mime.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(name)) return 'video'
  if (mime.startsWith('audio/') || /\.(mp3|wav|ogg)$/i.test(name)) return 'audio'
  return 'document'
}

async function commitUploads() {
  if (pendingUploads.value.length === 0 || props.uploading) return
  const files = pendingUploads.value.map((item) => item.file)
  emit('upload', files)

  const hasUploadListener = Boolean(instance?.vnode.props?.onUpload)
  if (hasUploadListener) {
    await nextTick()
    if (!props.uploading) {
      pendingUploads.value = []
      uploadDialogOpen.value = false
    }
    return
  }

  const created: MediaAsset[] = files.map((file, idx) => {
    const kind = detectKind(file.type, file.name)
    return {
      id: `med-${Date.now()}-${idx}`,
      name: file.name,
      title: file.name.replace(/\.[^.]+$/, ''),
      kind,
      mime: file.type || 'application/octet-stream',
      size: file.size,
      dimensions: kind === 'image' ? '1200 × 900' : undefined,
      duration: kind === 'video' || kind === 'audio' ? '00:45' : undefined,
      folder:
        folderFilter.value !== 'all' ? folderFilter.value : (folderOptions.value[0] ?? 'Marketing'),
      alt: '',
      caption: '',
      url: `https://cdn.example.com/media/${encodeURIComponent(file.name)}`,
      uploadedAt: new Date().toISOString().slice(0, 10),
      accent: 'from-slate-100 to-slate-200',
    }
  })

  emit('update:modelValue', [...created, ...props.modelValue])
  toast.success(
    'Upload complete',
    `Added ${created.length} ${created.length === 1 ? 'file' : 'files'} to ${props.title}.`,
  )
  pendingUploads.value = []
  uploadDialogOpen.value = false
}

function openCreateFolderDialog() {
  newFolderName.value = ''
  folderError.value = ''
  folderDialogOpen.value = true
}

function createFolder() {
  const trimmed = newFolderName.value.trim()
  if (!trimmed) {
    folderError.value = 'Folder name is required.'
    return
  }
  const exists = folderOptions.value.some((f) => f.toLowerCase() === trimmed.toLowerCase())
  if (exists) {
    folderError.value = 'A folder with this name already exists.'
    return
  }
  localCustomFolders.value.push(trimmed)
  emit('update:folders', Array.from(new Set([...props.folders, ...localCustomFolders.value])))
  emit('createFolder', trimmed)
  folderFilter.value = trimmed
  folderDialogOpen.value = false
  toast.success('Folder created', `Created "${trimmed}" folder category.`)
}

function clearFilters() {
  kindFilter.value = 'all'
  folderFilter.value = 'all'
  searchQuery.value = ''
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="title">
      <template #actions>
        <Button
          v-if="selectedIds.length > 0"
          variant="destructive"
          @click="requestDelete(selectedIds)"
        >
          Delete Selected ({{ selectedIds.length }})
        </Button>
        <Button variant="outline" @click="openCreateFolderDialog">New Folder</Button>
        <Button @click="uploadDialogOpen = true">Upload Files</Button>
      </template>
    </PageHeader>

    <Card>
      <CardContent class="space-y-4 pt-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div
            class="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filter by media type"
          >
            <button
              v-for="tab in [
                { id: 'all', label: 'All', count: kindCounts.all },
                { id: 'image', label: 'Images', count: kindCounts.image },
                { id: 'video', label: 'Videos', count: kindCounts.video },
                { id: 'document', label: 'Documents', count: kindCounts.document },
                { id: 'audio', label: 'Audio', count: kindCounts.audio },
              ] as const"
              :key="tab.id"
              type="button"
              role="tab"
              :aria-selected="kindFilter === tab.id"
              class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
              :class="
                kindFilter === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              "
              @click="kindFilter = tab.id"
            >
              <span>{{ tab.label }}</span>
              <span class="text-xs opacity-80 tabular-nums">{{ tab.count }}</span>
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <div class="relative w-56">
              <Search
                class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                v-model="searchQuery"
                aria-label="Search media assets"
                placeholder="Search files..."
                class="pl-9"
              />
            </div>

            <div class="w-40">
              <Select v-model="folderFilter">
                <SelectTrigger aria-label="Filter by folder">
                  <SelectValue placeholder="All folders" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="folder in folderList" :key="folder" :value="folder">
                    {{ folder === 'all' ? 'All Folders' : folder }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="flex items-center rounded-lg border border-border bg-card p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                :aria-pressed="viewMode === 'grid'"
                class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors"
                :class="
                  viewMode === 'grid'
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                "
                @click="viewMode = 'grid'"
              >
                <LayoutGrid class="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="List view"
                :aria-pressed="viewMode === 'list'"
                class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors"
                :class="
                  viewMode === 'list'
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                "
                @click="viewMode = 'list'"
              >
                <List class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted-foreground"
        >
          <div class="flex items-center gap-2">
            <span class="font-medium text-foreground tabular-nums">
              {{ formatFileSize(totalUsedBytes) }}
            </span>
            <span>of {{ formatFileSize(quotaBytes) }} used</span>
          </div>
          <div class="flex w-48 items-center gap-2">
            <Progress :model-value="storagePercent" class="h-1.5" />
            <span class="tabular-nums">{{ storagePercent }}%</span>
          </div>
        </div>
      </CardContent>
    </Card>

    <EmptyState
      v-if="filteredAssets.length === 0"
      title="No media assets found"
      description="Try adjusting your search or filter criteria, or upload new files."
    >
      <template #actions>
        <Button variant="outline" @click="clearFilters">Clear Filters</Button>
        <Button @click="uploadDialogOpen = true">Upload Files</Button>
      </template>
    </EmptyState>

    <div
      v-else-if="viewMode === 'grid'"
      class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    >
      <div
        v-for="asset in filteredAssets"
        :key="asset.id"
        class="group relative flex flex-col overflow-hidden rounded-lg border bg-card transition-colors"
        :class="
          isSelected(asset.id)
            ? 'border-primary ring-1 ring-primary'
            : 'border-border hover:border-foreground/30'
        "
      >
        <div
          class="relative flex aspect-4/3 cursor-pointer items-center justify-center overflow-hidden"
          :class="
            asset.kind === 'image' && asset.url && !failedIds.has(asset.id)
              ? 'bg-muted/60 [background-image:linear-gradient(45deg,#e5e7eb_25%,transparent_25%),linear-gradient(-45deg,#e5e7eb_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5e7eb_75%),linear-gradient(-45deg,transparent_75%,#e5e7eb_75%)] [background-size:16px_16px] [background-position:0_0,0_8px,8px_-8px,-8px_0]'
              : ['bg-gradient-to-br', asset.accent ?? 'from-slate-100 to-slate-200']
          "
          @click="openInspector(asset)"
        >
          <img
            v-if="asset.kind === 'image' && asset.url && !failedIds.has(asset.id)"
            :src="asset.url"
            :alt="asset.alt || asset.name"
            class="h-full w-full object-contain p-2 transition-transform duration-200 group-hover:scale-105"
            @error="markImageFailed(asset.id)"
          />
          <component
            :is="kindIcon(asset.kind)"
            v-else
            class="h-10 w-10 text-muted-foreground transition-transform duration-200 group-hover:scale-105"
            aria-hidden="true"
          />

          <div
            class="absolute top-2.5 left-2.5 inline-flex items-center justify-center rounded-md bg-card/90 p-1 shadow-xs"
            @click.stop
          >
            <Checkbox
              :model-value="isSelected(asset.id)"
              :aria-label="`Select ${asset.name}`"
              @update:model-value="(val) => toggleSelect(asset.id, Boolean(val))"
            />
          </div>

          <Badge variant="outline" class="absolute right-2.5 bottom-2.5 bg-card/90 uppercase">
            {{ asset.kind }}
          </Badge>
        </div>

        <button
          type="button"
          class="flex flex-1 cursor-pointer flex-col justify-between gap-1.5 p-3 text-left"
          @click="openInspector(asset)"
        >
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-foreground">{{ asset.title }}</p>
            <p class="truncate text-xs text-muted-foreground">{{ asset.name }}</p>
          </div>
          <div
            class="flex items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums"
          >
            <span>{{ formatFileSize(asset.size) }}</span>
            <span>{{ asset.dimensions ?? asset.duration ?? asset.folder }}</span>
          </div>
        </button>
      </div>
    </div>

    <Card v-else>
      <div class="divide-y divide-border">
        <div
          v-for="asset in filteredAssets"
          :key="asset.id"
          class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/40"
        >
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <Checkbox
              :model-value="isSelected(asset.id)"
              :aria-label="`Select ${asset.name}`"
              @update:model-value="(val) => toggleSelect(asset.id, Boolean(val))"
            />
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg"
              :class="
                asset.kind === 'image' && asset.url && !failedIds.has(asset.id)
                  ? 'border border-border bg-muted/60 [background-image:linear-gradient(45deg,#e5e7eb_25%,transparent_25%),linear-gradient(-45deg,#e5e7eb_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5e7eb_75%),linear-gradient(-45deg,transparent_75%,#e5e7eb_75%)] [background-size:12px_12px] [background-position:0_0,0_6px,6px_-6px,-6px_0]'
                  : ['bg-gradient-to-br', asset.accent ?? 'from-slate-100 to-slate-200']
              "
            >
              <img
                v-if="asset.kind === 'image' && asset.url && !failedIds.has(asset.id)"
                :src="asset.url"
                :alt="asset.alt || asset.name"
                class="h-full w-full object-contain p-1"
                @error="markImageFailed(asset.id)"
              />
              <component
                :is="kindIcon(asset.kind)"
                v-else
                class="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
            <button
              type="button"
              class="min-w-0 cursor-pointer text-left"
              @click="openInspector(asset)"
            >
              <p class="truncate text-sm font-medium text-foreground hover:underline">
                {{ asset.title }}
              </p>
              <p class="truncate text-xs text-muted-foreground">{{ asset.name }}</p>
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <Badge variant="outline" class="gap-1">
              <Folder class="h-3 w-3" aria-hidden="true" />
              {{ asset.folder }}
            </Badge>
            <span class="w-20 text-right tabular-nums">{{ formatFileSize(asset.size) }}</span>
            <span class="w-24 text-right tabular-nums">{{ asset.uploadedAt }}</span>
            <div class="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                aria-label="Copy asset URL"
                @click="copyAssetUrl(asset.url)"
              >
                <Copy class="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label="Delete asset"
                @click="requestDelete([asset.id])"
              >
                <Trash2 class="h-4 w-4 text-destructive" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>

    <Sheet :open="inspectorOpen" @update:open="inspectorOpen = Boolean($event)">
      <SheetContent side="right" class="flex w-full flex-col gap-5 overflow-y-auto sm:max-w-md">
        <template v-if="activeAsset">
          <SheetHeader>
            <SheetTitle>{{ activeAsset.title }}</SheetTitle>
            <SheetDescription>{{ activeAsset.name }}</SheetDescription>
          </SheetHeader>

          <div
            class="flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-border"
            :class="
              activeAsset.kind === 'image' && activeAsset.url && !failedIds.has(activeAsset.id)
                ? 'bg-muted/60 [background-image:linear-gradient(45deg,#e5e7eb_25%,transparent_25%),linear-gradient(-45deg,#e5e7eb_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5e7eb_75%),linear-gradient(-45deg,transparent_75%,#e5e7eb_75%)] [background-size:16px_16px] [background-position:0_0,0_8px,8px_-8px,-8px_0]'
                : ['bg-gradient-to-br', activeAsset.accent ?? 'from-slate-100 to-slate-200']
            "
          >
            <img
              v-if="
                activeAsset.kind === 'image' && activeAsset.url && !failedIds.has(activeAsset.id)
              "
              :src="activeAsset.url"
              :alt="activeAsset.alt || activeAsset.name"
              class="h-full w-full object-contain p-2"
              @error="markImageFailed(activeAsset.id)"
            />
            <component
              :is="kindIcon(activeAsset.kind)"
              v-else
              class="h-12 w-12 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div
            v-if="activeAsset.url || $slots['asset-actions']"
            class="flex flex-wrap items-center gap-2"
          >
            <Button
              v-if="activeAsset.url"
              as="a"
              :href="activeAsset.url"
              :download="activeAsset.name"
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              size="sm"
            >
              <Download class="h-4 w-4" aria-hidden="true" />
              Download
            </Button>
            <slot name="asset-actions" :asset="activeAsset" />
          </div>

          <div
            class="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/30 p-3 text-xs"
          >
            <div>
              <p class="text-muted-foreground">Type</p>
              <p class="font-medium text-foreground">{{ activeAsset.mime }}</p>
            </div>
            <div>
              <p class="text-muted-foreground">Size</p>
              <p class="font-medium text-foreground tabular-nums">
                {{ formatFileSize(activeAsset.size) }}
              </p>
            </div>
            <div v-if="activeAsset.dimensions">
              <p class="text-muted-foreground">Dimensions</p>
              <p class="font-medium text-foreground tabular-nums">{{ activeAsset.dimensions }}</p>
            </div>
            <div v-if="activeAsset.duration">
              <p class="text-muted-foreground">Duration</p>
              <p class="font-medium text-foreground tabular-nums">{{ activeAsset.duration }}</p>
            </div>
            <div>
              <p class="text-muted-foreground">Uploaded</p>
              <p class="font-medium text-foreground tabular-nums">{{ activeAsset.uploadedAt }}</p>
            </div>
          </div>

          <div class="space-y-4">
            <FormField v-slot="{ id }" label="Title">
              <Input :id="id" v-model="editTitle" />
            </FormField>

            <FormField label="Folder">
              <Select v-model="editFolder">
                <SelectTrigger>
                  <SelectValue placeholder="Select folder" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="folder in folderOptions" :key="folder" :value="folder">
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

            <div class="flex items-center gap-2">
              <Input :model-value="activeAsset.url" readonly aria-label="Public URL" />
              <Button variant="outline" @click="copyAssetUrl(activeAsset.url)">Copy</Button>
            </div>
          </div>

          <SheetFooter class="mt-auto flex-row justify-between gap-2 border-t border-border pt-4">
            <Button variant="destructive" @click="requestDelete([activeAsset.id])">Delete</Button>
            <Button shortcut="⌘S" @click="saveInspector">Save</Button>
          </SheetFooter>
        </template>
      </SheetContent>
    </Sheet>

    <Dialog :open="uploadDialogOpen" @update:open="uploadDialogOpen = Boolean($event)">
      <DialogContent class="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload Media Files</DialogTitle>
          <DialogDescription>
            Drag and drop images, videos, audio, or PDF documents to add them to your library.
          </DialogDescription>
        </DialogHeader>
        <FileUpload
          v-model="pendingUploads"
          multiple
          :disabled="uploading"
          accept="image/*,video/*,audio/*,.pdf"
        />
        <DialogFooter>
          <Button variant="outline" :disabled="uploading" @click="uploadDialogOpen = false">
            Cancel
          </Button>
          <Button
            :loading="uploading"
            :disabled="pendingUploads.length === 0 || uploading"
            @click="commitUploads"
          >
            Upload {{ pendingUploads.length > 0 ? `(${pendingUploads.length})` : '' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="folderDialogOpen" @update:open="folderDialogOpen = Boolean($event)">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Folder</DialogTitle>
          <DialogDescription>
            Add a new folder category to organize your media assets.
          </DialogDescription>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="createFolder">
          <FormField v-slot="{ id }" label="Folder Name" required :error="folderError">
            <Input
              :id="id"
              v-model="newFolderName"
              placeholder="e.g. Campaigns"
              @input="folderError = ''"
            />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" @click="folderDialogOpen = false">
              Cancel
            </Button>
            <Button type="submit">Create Folder</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <ConfirmDialog
      :open="deleteDialogOpen"
      title="Delete media asset(s)"
      :description="`Are you sure you want to permanently delete ${deleteTargetIds.length} selected ${deleteTargetIds.length === 1 ? 'asset' : 'assets'}?`"
      confirm-label="Delete"
      variant="destructive"
      @update:open="deleteDialogOpen = Boolean($event)"
      @confirm="confirmDelete"
    />
  </div>
</template>
