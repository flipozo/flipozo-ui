<script setup lang="ts">
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FileUpload, FormField, type UploadedFileItem } from '@/components/admin'

const props = withDefaults(
  defineProps<{
    folderLabels?: ReadonlyMap<string, string>
    open: boolean
    folders: string[]
    defaultFolder?: string
    uploading?: boolean
    error?: string | null
    maxSizeBytes?: number
    accept?: string
  }>(),
  {
    uploading: false,
    accept: 'image/*,video/*,audio/*,.pdf',
  },
)

const emit = defineEmits<{
  'update:open': [open: boolean]
  upload: [payload: { files: File[]; folder: string }]
}>()

const pendingUploads = ref<UploadedFileItem[]>([])
function initialFolder() {
  return props.defaultFolder && props.folders.includes(props.defaultFolder)
    ? props.defaultFolder
    : (props.folders[0] ?? '')
}
const targetFolder = ref(initialFolder())

watch(
  () => props.folders.slice(),
  (folders) => {
    if (!folders.includes(targetFolder.value)) targetFolder.value = initialFolder()
  },
)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      targetFolder.value = initialFolder()
    } else {
      clearPending()
    }
  },
)

watch(
  () => props.uploading,
  (isUploading, wasUploading) => {
    if (wasUploading && !isUploading && props.open && !props.error) {
      pendingUploads.value = []
      emit('update:open', false)
    }
  },
)

function submit() {
  if (pendingUploads.value.length === 0 || props.uploading) return
  emit('upload', {
    files: pendingUploads.value.map((item) => item.file),
    folder: targetFolder.value || props.folders[0] || '',
  })
}

function clearPending() {
  pendingUploads.value = []
}

defineExpose({ clearPending })
</script>

<template>
  <Dialog :open="open" @update:open="!uploading && emit('update:open', Boolean($event))">
    <DialogContent class="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Upload Media Files</DialogTitle>
        <DialogDescription>
          Drag and drop files or browse your device to add them to your library.
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-4">
        <FormField v-if="folders.length > 0" v-slot="{ id }" label="Destination Folder">
          <Select v-model="targetFolder" :disabled="uploading">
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

        <FileUpload
          v-model="pendingUploads"
          multiple
          :disabled="uploading"
          :accept="accept"
          :max-size-bytes="maxSizeBytes"
        />
        <p v-if="error" role="alert" class="text-sm text-destructive">{{ error }}</p>
      </div>

      <DialogFooter>
        <Button variant="outline" :disabled="uploading" @click="emit('update:open', false)">
          Cancel
        </Button>
        <Button
          :loading="uploading"
          :disabled="pendingUploads.length === 0 || uploading"
          @click="submit"
        >
          Upload {{ pendingUploads.length > 0 ? `(${pendingUploads.length})` : '' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
