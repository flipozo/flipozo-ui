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
    open: boolean
    folders: string[]
    defaultFolder?: string
    uploading?: boolean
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
const targetFolder = ref(props.defaultFolder ?? props.folders[0] ?? '')

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      targetFolder.value = props.defaultFolder ?? props.folders[0] ?? ''
    }
  },
)

watch(
  () => props.uploading,
  (isUploading, wasUploading) => {
    if (wasUploading && !isUploading && props.open) {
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
  <Dialog :open="open" @update:open="emit('update:open', Boolean($event))">
    <DialogContent class="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Upload Media Files</DialogTitle>
        <DialogDescription>
          Drag and drop images, videos, audio, or PDF documents to add them to your library.
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-4">
        <FormField v-if="folders.length > 0" label="Destination Folder">
          <Select v-model="targetFolder" :disabled="uploading">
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

        <FileUpload
          v-model="pendingUploads"
          multiple
          :disabled="uploading"
          :accept="accept"
        />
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
