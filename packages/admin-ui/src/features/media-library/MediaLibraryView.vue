<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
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
import { useMediaOperations } from './useMediaOperations'
import type { MediaAsset, MediaFolder, MediaLibraryServer, MediaMetadata } from './types'

export type { MediaAsset, MediaKind, MediaViewMode } from './types'

const props = withDefaults(
  defineProps<{
    modelValue: MediaAsset[]
    server?: MediaLibraryServer
    onUpload?: (files: File[], folder: string) => void
    title?: string
    showQuota?: boolean
    quotaBytes?: number | null
    usedBytes?: number
    loading?: boolean
    uploading?: boolean
    uploadError?: string | null
    accept?: string
    maxSizeBytes?: number
  }>(),
  {
    title: 'Media Library',
    showQuota: false,
    quotaBytes: null,
    loading: false,
    uploading: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [assets: MediaAsset[]]
  createFolder: [name: string]
  deleteAssets: [ids: string[]]
  upload: [files: File[], folder: string]
}>()

defineSlots<{
  'asset-actions'?: (props: { asset: MediaAsset }) => unknown
  'toolbar-extra'?: () => unknown
  quota?: (props: { usedBytes: number; quotaBytes: number | null }) => unknown
}>()

const toast = useToast()

const folders = defineModel<string[]>('folders', { default: () => [] })
const folderRecords = defineModel<MediaFolder[]>('folderRecords', { default: () => [] })
const assets = computed({
  get: () => props.modelValue,
  set: (value: MediaAsset[]) => emit('update:modelValue', value),
})
const {
  pending,
  saveError,
  deleteError,
  folderError,
  saveAsset,
  deleteAssets,
  createFolder: addFolder,
  kindFilter,
  folderFilter,
  folderSelection,
  folderLabels,
  folderList,
  folderOptions,
  allFolders,
  searchQuery,
  viewMode,
  selectedIds,
  kindCounts,
  filteredAssets,
  toggleSelect,
  toggleSelectAll,
  clearFilters,
} = useMediaOperations(assets, {
  folders,
  folderRecords,
  server: () => props.server,
  onDeleteAssets: (ids) => emit('deleteAssets', ids),
  onCreateFolder: (name) => emit('createFolder', name),
})
const missingUpload = ref(false)

const activeId = ref<string | null>(null)
const activeAsset = computed(() => props.modelValue.find((a) => a.id === activeId.value) ?? null)
const inspectorOpen = ref(false)
watch(activeAsset, (asset) => {
  if (!asset) inspectorOpen.value = false
})

const uploadDialogOpen = ref(false)
const uploadDialogRef = ref<InstanceType<typeof MediaUploadDialog> | null>(null)

const folderDialogOpen = ref(false)
const newFolderName = ref('')

const deleteDialogOpen = ref(false)
const deleteTargetIds = ref<string[]>([])

watch(filteredAssets, (assets) => {
  if (!deleteDialogOpen.value || pending.value === 'delete') return
  const visible = new Set(assets.map((a) => a.id))
  if (deleteTargetIds.value.some((id) => !visible.has(id))) {
    deleteDialogOpen.value = false
    deleteTargetIds.value = []
  }
})

const resolvedUsedBytes = computed(() =>
  typeof props.usedBytes === 'number'
    ? props.usedBytes
    : props.modelValue.reduce((sum, a) => sum + a.size, 0),
)

function openInspector(asset: MediaAsset) {
  saveError.value = ''
  activeId.value = asset.id
  inspectorOpen.value = true
}

async function handleInspectorUpdate(patch: Partial<MediaMetadata>) {
  const asset = activeAsset.value
  if (!asset || !(await saveAsset(asset.id, patch))) return
  toast.success('Asset updated', `Saved metadata for ${asset.name}.`)
  if (activeId.value === asset.id) inspectorOpen.value = false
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
  deleteError.value = ''
  deleteTargetIds.value = [...ids]
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  const ids = await deleteAssets(deleteTargetIds.value)
  if (!ids) return
  if (activeId.value && ids.includes(activeId.value)) {
    activeId.value = null
    inspectorOpen.value = false
  }
  toast.success('Deleted', `Removed ${ids.length} media ${ids.length === 1 ? 'asset' : 'assets'}.`)
  deleteTargetIds.value = []
  deleteDialogOpen.value = false
}

async function handleUpload({ files, folder }: { files: File[]; folder: string }) {
  missingUpload.value = !props.onUpload
  if (missingUpload.value) return
  emit('upload', files, folder)
  await nextTick()
  if (!props.uploading && !props.uploadError) {
    uploadDialogRef.value?.clearPending()
    uploadDialogOpen.value = false
  }
}

function openCreateFolderDialog() {
  newFolderName.value = ''
  folderError.value = ''
  folderDialogOpen.value = true
}

async function createFolder() {
  const folder = await addFolder(newFolderName.value)
  if (!folder) return
  folderDialogOpen.value = false
  toast.success('Folder created', `Created "${folder.name}" folder category.`)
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
          v-model:folder="folderSelection"
          v-model:view-mode="viewMode"
          :folder-labels="folderLabels"
          :all-folders="allFolders"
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

    <p role="status" aria-atomic="true" class="sr-only">
      <template v-if="!loading">
        {{ filteredAssets.length }} media {{ filteredAssets.length === 1 ? 'asset' : 'assets' }},
        {{ selectedIds.length }} selected
      </template>
    </p>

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
      :folder-labels="folderLabels"
      :assets="filteredAssets"
      :selected-ids="selectedIds"
      @select="openInspector"
      @toggle-select="toggleSelect"
    />

    <MediaList
      v-else
      :folder-labels="folderLabels"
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
            :aria-label="`Copy asset URL for ${asset.name}`"
            @click="copyAssetUrl(asset.url)"
          >
            <Copy class="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            :aria-label="`Delete asset ${asset.name}`"
            @click="requestDelete([asset.id])"
          >
            <Trash2 class="size-4 text-destructive" aria-hidden="true" />
          </Button>
        </div>
      </template>
    </MediaList>

    <MediaInspectorSheet
      v-model:open="inspectorOpen"
      :folder-labels="folderLabels"
      :asset="activeAsset"
      :saving="pending === 'save'"
      :error="saveError"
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
      :folder-labels="folderLabels"
      :folders="folderOptions"
      :default-folder="folderFilter ?? folderOptions[0]"
      :uploading="uploading"
      :error="
        missingUpload && !onUpload
          ? 'Uploads are not configured. Contact your administrator.'
          : uploadError
      "
      :accept="accept"
      :max-size-bytes="maxSizeBytes"
      @upload="handleUpload"
    />

    <Dialog
      :open="folderDialogOpen"
      @update:open="pending !== 'create' && (folderDialogOpen = Boolean($event))"
    >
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
              :disabled="pending === 'create'"
              placeholder="e.g. Campaigns"
              @input="folderError = ''"
            />
          </FormField>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              :disabled="pending === 'create'"
              @click="folderDialogOpen = false"
            >
              Cancel
            </Button>
            <Button type="submit" :loading="pending === 'create'">Create Folder</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <ConfirmDialog
      :open="deleteDialogOpen"
      :close-on-confirm="false"
      :loading="pending === 'delete'"
      title="Delete media asset(s)"
      :description="`Are you sure you want to permanently delete ${deleteTargetIds.length} selected ${deleteTargetIds.length === 1 ? 'asset' : 'assets'}?`"
      confirm-label="Delete"
      variant="destructive"
      @update:open="deleteDialogOpen = Boolean($event)"
      @cancel="deleteError = ''"
      @confirm="confirmDelete"
    >
      <p v-if="deleteError" role="alert" class="text-sm text-destructive">
        {{ deleteError }}
      </p>
    </ConfirmDialog>
  </div>
</template>
