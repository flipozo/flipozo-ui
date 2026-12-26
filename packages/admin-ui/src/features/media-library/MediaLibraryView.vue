<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, ref } from 'vue'
import { Copy, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useToast } from '@/composables/useToast'
import { ConfirmDialog, EmptyState, FormField, LoadingState, PageHeader } from '@/components/admin'
import MediaGrid from './MediaGrid.vue'
import MediaInspectorSheet from './MediaInspectorSheet.vue'
import MediaList from './MediaList.vue'
import MediaQuotaBar from './MediaQuotaBar.vue'
import MediaToolbar from './MediaToolbar.vue'
import MediaUploadDialog from './MediaUploadDialog.vue'
import type { MediaAsset, MediaKind, MediaViewMode } from './types'

export type { MediaAsset, MediaKind, MediaViewMode } from './types'

const props = withDefaults(
  defineProps<{
    modelValue: MediaAsset[]
    folders?: string[]
    title?: string
    showQuota?: boolean
    quotaBytes?: number | null
    usedBytes?: number
    loading?: boolean
    uploading?: boolean
  }>(),
  {
    folders: () => ['Brand', 'Marketing', 'Products', 'System'],
    title: 'Media Library',
    showQuota: false,
    quotaBytes: null,
    loading: false,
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
  'toolbar-extra'?: () => unknown
  quota?: (props: { usedBytes: number; quotaBytes: number | null }) => unknown
}>()

const instance = getCurrentInstance()
const toast = useToast()

const localCustomFolders = ref<string[]>([...props.folders])
const kindFilter = ref<MediaKind | 'all'>('all')
const folderFilter = ref('all')
const searchQuery = ref('')
const viewMode = ref<MediaViewMode>('grid')
const selectedIds = ref<string[]>([])

const activeAsset = ref<MediaAsset | null>(null)
const inspectorOpen = ref(false)

const uploadDialogOpen = ref(false)
const uploadDialogRef = ref<InstanceType<typeof MediaUploadDialog> | null>(null)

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

const kindCounts = computed<Record<MediaKind | 'all', number>>(() => ({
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

const resolvedUsedBytes = computed(() =>
  typeof props.usedBytes === 'number'
    ? props.usedBytes
    : props.modelValue.reduce((sum, a) => sum + a.size, 0),
)

function toggleSelect(id: string) {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter((item) => item !== id)
  } else {
    selectedIds.value = [...selectedIds.value, id]
  }
}

function toggleSelectAll(checked: boolean) {
  if (checked) {
    selectedIds.value = filteredAssets.value.map((a) => a.id)
  } else {
    selectedIds.value = []
  }
}

function openInspector(asset: MediaAsset) {
  activeAsset.value = asset
  inspectorOpen.value = true
}

function handleInspectorUpdate(
  patch: Partial<Pick<MediaAsset, 'title' | 'alt' | 'caption' | 'folder'>>,
) {
  if (!activeAsset.value) return
  const targetId = activeAsset.value.id
  const updated = props.modelValue.map((a) => (a.id === targetId ? { ...a, ...patch } : a))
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

async function handleUpload(payload: { files: File[]; folder: string }) {
  const { files, folder } = payload
  emit('upload', files)

  const hasUploadListener = Boolean(instance?.vnode.props?.onUpload)
  if (hasUploadListener) {
    await nextTick()
    if (!props.uploading) {
      uploadDialogRef.value?.clearPending()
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
      folder: folder || (folderOptions.value[0] ?? 'General'),
      alt: '',
      caption: '',
      url: '',
      uploadedAt: new Date().toISOString().slice(0, 10),
      accent: 'from-slate-100 to-slate-200',
    }
  })

  emit('update:modelValue', [...created, ...props.modelValue])
  toast.success(
    'Upload complete',
    `Added ${created.length} ${created.length === 1 ? 'file' : 'files'} to ${props.title}.`,
  )
  uploadDialogRef.value?.clearPending()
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
        <MediaToolbar
          v-model:kind="kindFilter"
          v-model:search="searchQuery"
          v-model:folder="folderFilter"
          v-model:view-mode="viewMode"
          :folders="folderList"
          :counts="kindCounts"
        >
          <template v-if="$slots['toolbar-extra']" #actions>
            <slot name="toolbar-extra" />
          </template>
        </MediaToolbar>

        <slot
          v-if="showQuota || $slots.quota"
          name="quota"
          :used-bytes="resolvedUsedBytes"
          :quota-bytes="quotaBytes ?? null"
        >
          <MediaQuotaBar :used-bytes="resolvedUsedBytes" :quota-bytes="quotaBytes" />
        </slot>
      </CardContent>
    </Card>

    <Card v-if="loading && filteredAssets.length === 0" class="p-4">
      <LoadingState :rows="5" />
    </Card>

    <EmptyState
      v-else-if="filteredAssets.length === 0"
      title="No media assets found"
      description="Try adjusting your search or filter criteria, or upload new files."
    >
      <template #actions>
        <Button variant="outline" @click="clearFilters">Clear Filters</Button>
        <Button @click="uploadDialogOpen = true">Upload Files</Button>
      </template>
    </EmptyState>

    <MediaGrid
      v-else-if="viewMode === 'grid'"
      :assets="filteredAssets"
      :selected-ids="selectedIds"
      @select="openInspector"
      @toggle-select="toggleSelect"
    />

    <MediaList
      v-else
      :assets="filteredAssets"
      :selected-ids="selectedIds"
      @select="openInspector"
      @toggle-select="toggleSelect"
      @toggle-all="toggleSelectAll"
    >
      <template #row-actions="{ asset }">
        <div class="inline-flex items-center gap-1">
          <Button
            v-if="asset.url"
            variant="ghost"
            size="sm"
            aria-label="Copy asset URL"
            @click="copyAssetUrl(asset.url)"
          >
            <Copy class="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Delete asset"
            @click="requestDelete([asset.id])"
          >
            <Trash2 class="size-4 text-destructive" aria-hidden="true" />
          </Button>
        </div>
      </template>
    </MediaList>

    <MediaInspectorSheet
      v-model:open="inspectorOpen"
      :asset="activeAsset"
      :folders="folderOptions"
      @update="handleInspectorUpdate"
      @delete="(id) => requestDelete([id])"
      @copy-url="copyAssetUrl"
    >
      <template v-if="$slots['asset-actions']" #asset-actions="slotProps">
        <slot name="asset-actions" v-bind="slotProps" />
      </template>
    </MediaInspectorSheet>

    <MediaUploadDialog
      ref="uploadDialogRef"
      v-model:open="uploadDialogOpen"
      :folders="folderOptions"
      :default-folder="folderFilter !== 'all' ? folderFilter : folderOptions[0]"
      :uploading="uploading"
      @upload="handleUpload"
    />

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
