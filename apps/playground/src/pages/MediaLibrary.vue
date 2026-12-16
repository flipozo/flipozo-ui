<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Copy,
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
import {
  Badge,
  Button,
  Card,
  CardContent,
  Checkbox,
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  FileUpload,
  FormField,
  Input,
  PageHeader,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Textarea,
  formatFileSize,
  useToast,
  type UploadedFileItem,
} from '@flipozo/admin-ui'

type MediaKind = 'image' | 'video' | 'document' | 'audio'

interface MediaAsset {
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
  accent: string
}

const toast = useToast()

const assets = ref<MediaAsset[]>([
  {
    id: 'med-1',
    name: 'hero-banner-q4.webp',
    title: 'Q4 Storefront Hero Banner',
    kind: 'image',
    mime: 'image/webp',
    size: 842_100,
    dimensions: '1920 × 1080',
    folder: 'Marketing',
    alt: 'Minimalist workspace hero banner for Q4 campaign',
    caption: 'Homepage primary hero graphic',
    url: 'https://cdn.example.com/media/hero-banner-q4.webp',
    uploadedAt: '2026-12-14',
    accent: 'from-slate-100 to-slate-200',
  },
  {
    id: 'med-2',
    name: 'product-headphones-studio.png',
    title: 'Wireless Headphones Studio Shot',
    kind: 'image',
    mime: 'image/png',
    size: 1_420_500,
    dimensions: '1600 × 1600',
    folder: 'Products',
    alt: 'Matte black wireless headphones on light studio surface',
    caption: 'Primary SKU-402 gallery image',
    url: 'https://cdn.example.com/media/product-headphones-studio.png',
    uploadedAt: '2026-12-12',
    accent: 'from-zinc-100 to-stone-200',
  },
  {
    id: 'med-3',
    name: 'onboarding-walkthrough.mp4',
    title: 'Workspace Onboarding Walkthrough',
    kind: 'video',
    mime: 'video/mp4',
    size: 18_450_000,
    dimensions: '1920 × 1080',
    duration: '02:14',
    folder: 'Marketing',
    alt: 'Product walkthrough video',
    caption: 'Embedded on getting started page',
    url: 'https://cdn.example.com/media/onboarding-walkthrough.mp4',
    uploadedAt: '2026-12-10',
    accent: 'from-slate-100 to-blue-100',
  },
  {
    id: 'med-4',
    name: 'brand-guidelines-2026.pdf',
    title: 'Brand Guidelines 2026',
    kind: 'document',
    mime: 'application/pdf',
    size: 3_120_000,
    folder: 'Brand',
    alt: 'Brand guidelines document',
    caption: 'Official typography and color spec',
    url: 'https://cdn.example.com/media/brand-guidelines-2026.pdf',
    uploadedAt: '2026-12-08',
    accent: 'from-neutral-100 to-slate-200',
  },
  {
    id: 'med-5',
    name: 'notification-chime.mp3',
    title: 'Order Notification Chime',
    kind: 'audio',
    mime: 'audio/mpeg',
    size: 245_000,
    duration: '00:03',
    folder: 'System',
    alt: 'Subtle notification audio chime',
    caption: 'POS order alert sound',
    url: 'https://cdn.example.com/media/notification-chime.mp3',
    uploadedAt: '2026-12-05',
    accent: 'from-stone-100 to-neutral-200',
  },
  {
    id: 'med-6',
    name: 'lookbook-winter-01.jpg',
    title: 'Winter Lookbook Editorial',
    kind: 'image',
    mime: 'image/jpeg',
    size: 980_400,
    dimensions: '1440 × 1800',
    folder: 'Marketing',
    alt: 'Winter collection editorial portrait',
    caption: 'Blog post featured cover',
    url: 'https://cdn.example.com/media/lookbook-winter-01.jpg',
    uploadedAt: '2026-12-02',
    accent: 'from-slate-100 to-zinc-200',
  },
  {
    id: 'med-7',
    name: 'invoice-template-v3.pdf',
    title: 'Enterprise Invoice Template',
    kind: 'document',
    mime: 'application/pdf',
    size: 512_800,
    folder: 'System',
    alt: 'Enterprise invoice layout PDF',
    caption: 'Billing export attachment',
    url: 'https://cdn.example.com/media/invoice-template-v3.pdf',
    uploadedAt: '2026-11-29',
    accent: 'from-gray-100 to-slate-200',
  },
  {
    id: 'med-8',
    name: 'desk-lamp-detail.webp',
    title: 'Minimalist Desk Lamp Detail',
    kind: 'image',
    mime: 'image/webp',
    size: 615_200,
    dimensions: '1200 × 1200',
    folder: 'Products',
    alt: 'Brushed aluminum desk lamp close-up',
    caption: 'Catalog thumbnail',
    url: 'https://cdn.example.com/media/desk-lamp-detail.webp',
    uploadedAt: '2026-11-25',
    accent: 'from-zinc-100 to-slate-200',
  },
])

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

const customFolders = ref<string[]>(['Brand', 'Marketing', 'Products', 'System'])
const folderDialogOpen = ref(false)
const newFolderName = ref('')
const folderError = ref('')

const deleteDialogOpen = ref(false)
const deleteTargetIds = ref<string[]>([])

const folders = computed(() => {
  const set = new Set([...customFolders.value, ...assets.value.map((a) => a.folder)])
  return ['all', ...Array.from(set).sort()]
})

const folderOptions = computed(() => folders.value.filter((f) => f !== 'all'))

const kindCounts = computed(() => ({
  all: assets.value.length,
  image: assets.value.filter((a) => a.kind === 'image').length,
  video: assets.value.filter((a) => a.kind === 'video').length,
  document: assets.value.filter((a) => a.kind === 'document').length,
  audio: assets.value.filter((a) => a.kind === 'audio').length,
}))

const filteredAssets = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return assets.value.filter((asset) => {
    if (kindFilter.value !== 'all' && asset.kind !== kindFilter.value) return false
    if (folderFilter.value !== 'all' && asset.folder !== folderFilter.value) return false
    if (q) {
      const hay = `${asset.name} ${asset.title} ${asset.folder} ${asset.alt}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const totalUsedBytes = computed(() => assets.value.reduce((sum, a) => sum + a.size, 0))
const storageQuotaBytes = 100 * 1024 * 1024 // 100 MB demo quota
const storagePercent = computed(() =>
  Math.min(100, Math.round((totalUsedBytes.value / storageQuotaBytes) * 100)),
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
  activeAsset.value.title = editTitle.value.trim() || activeAsset.value.name
  activeAsset.value.alt = editAlt.value.trim()
  activeAsset.value.caption = editCaption.value.trim()
  activeAsset.value.folder = editFolder.value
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
  assets.value = assets.value.filter((a) => !toRemove.has(a.id))
  selectedIds.value = selectedIds.value.filter((id) => !toRemove.has(id))
  if (activeAsset.value && toRemove.has(activeAsset.value.id)) {
    activeAsset.value = null
    inspectorOpen.value = false
  }
  toast.success('Deleted', `Removed ${toRemove.size} media ${toRemove.size === 1 ? 'asset' : 'assets'}.`)
  deleteTargetIds.value = []
}

function detectKind(mime: string, name: string): MediaKind {
  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(name)) return 'image'
  if (mime.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(name)) return 'video'
  if (mime.startsWith('audio/') || /\.(mp3|wav|ogg)$/i.test(name)) return 'audio'
  return 'document'
}

function commitUploads() {
  if (pendingUploads.value.length === 0) return
  const created: MediaAsset[] = pendingUploads.value.map((item, idx) => {
    const file = item.file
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
      folder: folderFilter.value !== 'all' ? folderFilter.value : 'Marketing',
      alt: '',
      caption: '',
      url: `https://cdn.example.com/media/${encodeURIComponent(file.name)}`,
      uploadedAt: new Date().toISOString().slice(0, 10),
      accent: 'from-slate-100 to-slate-200',
    }
  })

  assets.value = [...created, ...assets.value]
  toast.success('Upload complete', `Added ${created.length} ${created.length === 1 ? 'file' : 'files'} to Media Library.`)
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
  customFolders.value.push(trimmed)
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
    <PageHeader title="Media Library">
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

    <!-- Toolbar & Storage Summary -->
    <Card>
      <CardContent class="space-y-4 pt-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <!-- Kind Filter Pills -->
          <div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter by media type">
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

          <!-- Search, Folder, View Toggle -->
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
                  <SelectItem v-for="folder in folders" :key="folder" :value="folder">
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

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
          <div class="flex items-center gap-2">
            <span class="font-medium text-foreground tabular-nums">
              {{ formatFileSize(totalUsedBytes) }}
            </span>
            <span>of {{ formatFileSize(storageQuotaBytes) }} used</span>
          </div>
          <div class="flex w-48 items-center gap-2">
            <Progress :model-value="storagePercent" class="h-1.5" />
            <span class="tabular-nums">{{ storagePercent }}%</span>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Empty State -->
    <EmptyState
      v-if="filteredAssets.length === 0"
      title="No media assets found"
      description="Try adjusting your search or filter criteria, or upload new files."
    >
      <template #actions>
        <Button variant="outline" @click="clearFilters">Clear Filters</Button>
        <Button variant="outline" @click="openCreateFolderDialog">New Folder</Button>
        <Button @click="uploadDialogOpen = true">Upload Files</Button>
      </template>
    </EmptyState>

    <!-- Grid View -->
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
          class="relative flex aspect-4/3 cursor-pointer items-center justify-center bg-gradient-to-br"
          :class="asset.accent"
          @click="openInspector(asset)"
        >
          <component
            :is="kindIcon(asset.kind)"
            class="h-10 w-10 text-muted-foreground transition-transform duration-200 group-hover:scale-105"
            aria-hidden="true"
          />

          <div
            class="absolute top-2.5 left-2.5 rounded bg-card/90 p-0.5 shadow-xs"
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
          <div class="flex items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
            <span>{{ formatFileSize(asset.size) }}</span>
            <span>{{ asset.dimensions ?? asset.duration ?? asset.folder }}</span>
          </div>
        </button>
      </div>
    </div>

    <!-- List View -->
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
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br"
              :class="asset.accent"
            >
              <component :is="kindIcon(asset.kind)" class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <button
              type="button"
              class="min-w-0 cursor-pointer text-left"
              @click="openInspector(asset)"
            >
              <p class="truncate text-sm font-medium text-foreground hover:underline">{{ asset.title }}</p>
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

    <!-- Asset Inspector Sheet -->
    <Sheet :open="inspectorOpen" @update:open="inspectorOpen = $event">
      <SheetContent side="right" class="flex w-full flex-col gap-5 overflow-y-auto sm:max-w-md">
        <template v-if="activeAsset">
          <SheetHeader>
            <SheetTitle>{{ activeAsset.title }}</SheetTitle>
            <SheetDescription>{{ activeAsset.name }}</SheetDescription>
          </SheetHeader>

          <div
            class="flex aspect-video items-center justify-center rounded-lg border border-border bg-gradient-to-br"
            :class="activeAsset.accent"
          >
            <component
              :is="kindIcon(activeAsset.kind)"
              class="h-12 w-12 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div class="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/30 p-3 text-xs">
            <div>
              <p class="text-muted-foreground">Type</p>
              <p class="font-medium text-foreground">{{ activeAsset.mime }}</p>
            </div>
            <div>
              <p class="text-muted-foreground">Size</p>
              <p class="font-medium text-foreground tabular-nums">{{ formatFileSize(activeAsset.size) }}</p>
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
              <Input :id="id" v-model="editAlt" placeholder="Describe this asset for accessibility" />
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

    <!-- Upload Dialog -->
    <Dialog :open="uploadDialogOpen" @update:open="uploadDialogOpen = $event">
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
          accept="image/*,video/*,audio/*,.pdf"
          hint="Supports images, video, audio, and PDF up to 25 MB each."
        />
        <DialogFooter>
          <Button variant="outline" @click="uploadDialogOpen = false">Cancel</Button>
          <Button :disabled="pendingUploads.length === 0" @click="commitUploads">
            Add {{ pendingUploads.length > 0 ? `(${pendingUploads.length})` : '' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Create Folder Dialog -->
    <Dialog :open="folderDialogOpen" @update:open="folderDialogOpen = $event">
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

    <!-- Delete Confirmation -->
    <ConfirmDialog
      :open="deleteDialogOpen"
      title="Delete media asset(s)"
      :description="`Are you sure you want to permanently delete ${deleteTargetIds.length} selected ${deleteTargetIds.length === 1 ? 'asset' : 'assets'}?`"
      confirm-label="Delete"
      variant="destructive"
      @update:open="deleteDialogOpen = $event"
      @confirm="confirmDelete"
    />
  </div>
</template>
