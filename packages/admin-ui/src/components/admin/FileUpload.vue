<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { File as FileIcon, RotateCw, UploadCloud, X } from '@lucide/vue'
import { formatFileSize } from '@/lib/formatters'
import { cn } from '@/lib/cn'

export interface UploadedFileItem {
  id: string
  file: File
  progress?: number
  status?: 'uploading' | 'error' | 'done'
  previewUrl?: string
}

const props = withDefaults(
  defineProps<{
    modelValue?: UploadedFileItem[]
    accept?: string
    multiple?: boolean
    maxSizeBytes?: number
    disabled?: boolean
    class?: string
  }>(),
  {
    modelValue: () => [],
    multiple: false,
    maxSizeBytes: 5 * 1024 * 1024,
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [files: UploadedFileItem[]]
  files: [files: File[]]
  error: [message: string]
  retry: [id: string]
  cancel: [id: string]
}>()

const createdObjectUrls = new Set<string>()

onBeforeUnmount(() => {
  for (const url of createdObjectUrls) {
    URL.revokeObjectURL(url)
  }
  createdObjectUrls.clear()
})

function buildPreviewUrl(file: File): string | undefined {
  if (!file.type.startsWith('image/')) return undefined
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return undefined
  const url = URL.createObjectURL(file)
  createdObjectUrls.add(url)
  return url
}

const dragging = ref(false)
const errorMessage = ref<string | null>(null)

function matchesAccept(file: File, accept: string | undefined): boolean {
  if (!accept) return true
  const tokens = accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
  if (tokens.length === 0) return true
  const fileName = file.name.toLowerCase()
  const mime = file.type.toLowerCase()
  return tokens.some((token) => {
    if (token.startsWith('.')) return fileName.endsWith(token)
    if (token.endsWith('/*')) return mime.startsWith(token.slice(0, -1))
    return mime === token
  })
}

function handleFiles(fileList: FileList | null) {
  if (!fileList || props.disabled) return
  errorMessage.value = null
  const validFiles: File[] = []

  for (const file of Array.from(fileList)) {
    if (!matchesAccept(file, props.accept)) {
      const msg = `"${file.name}" has an unsupported file type.`
      errorMessage.value = msg
      emit('error', msg)
      continue
    }
    if (file.size > props.maxSizeBytes) {
      const msg = `"${file.name}" exceeds the ${formatFileSize(props.maxSizeBytes)} limit.`
      errorMessage.value = msg
      emit('error', msg)
      continue
    }
    validFiles.push(file)
    if (!props.multiple) break
  }

  if (validFiles.length === 0) return

  const mapped: UploadedFileItem[] = validFiles.map((file, idx) => ({
    id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
    file,
    progress: 100,
    status: 'done',
    previewUrl: buildPreviewUrl(file),
  }))

  const next = props.multiple ? [...props.modelValue, ...mapped] : mapped
  emit('update:modelValue', next)
  emit('files', validFiles)
}

function onDrop(event: DragEvent) {
  dragging.value = false
  handleFiles(event.dataTransfer?.files ?? null)
}

function removeFile(id: string) {
  if (props.disabled) return
  const target = props.modelValue.find((item) => item.id === id)
  if (target?.previewUrl && createdObjectUrls.has(target.previewUrl)) {
    URL.revokeObjectURL(target.previewUrl)
    createdObjectUrls.delete(target.previewUrl)
  }
  if (target?.status === 'uploading') {
    emit('cancel', id)
  }
  const next = props.modelValue.filter((item) => item.id !== id)
  emit('update:modelValue', next)
}
</script>

<template>
  <div :class="cn('space-y-3', props.class)">
    <label
      :class="
        cn(
          'flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card px-6 py-8 text-center transition-colors focus-within:ring-2 focus-within:ring-ring cursor-pointer',
          dragging && 'border-primary bg-accent/40',
          disabled && 'pointer-events-none opacity-50',
        )
      "
      @dragover.prevent="dragging = !disabled"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <UploadCloud class="mb-2 h-7 w-7 text-muted-foreground" aria-hidden="true" />
      <span class="text-sm font-medium text-foreground"> Drop files here or click to browse </span>
      <span class="mt-1 text-xs text-muted-foreground">
        Max size {{ formatFileSize(maxSizeBytes) }}
        <span v-if="accept"> · Accepted: {{ accept }}</span>
      </span>
      <input
        aria-label="Drop files here or click to browse"
        type="file"
        class="sr-only"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        @change="
          (ev) => {
            const input = ev.target as HTMLInputElement
            handleFiles(input.files)
            input.value = ''
          }
        "
      />
    </label>

    <p v-if="errorMessage" role="alert" class="text-xs font-medium text-destructive">
      {{ errorMessage }}
    </p>

    <ul v-if="modelValue.length > 0" class="space-y-2">
      <li
        v-for="item in modelValue"
        :key="item.id"
        class="flex items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2 text-sm"
      >
        <div class="flex min-w-0 flex-1 items-center gap-2.5">
          <img
            v-if="item.previewUrl"
            :src="item.previewUrl"
            :alt="item.file.name"
            class="h-9 w-9 shrink-0 rounded object-cover border border-border"
          />
          <FileIcon v-else class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div class="min-w-0 flex-1">
            <p class="truncate font-medium text-foreground">{{ item.file.name }}</p>
            <p class="text-xs text-muted-foreground">
              {{ formatFileSize(item.file.size) }}
              <span v-if="item.status === 'error'" class="ml-1.5 font-medium text-destructive">
                · Upload failed
              </span>
              <span v-else-if="item.status === 'uploading'" class="ml-1.5">
                · Uploading…
              </span>
            </p>
            <div
              v-if="item.progress !== undefined && item.progress < 100 && item.status !== 'error'"
              class="mt-1 h-1 w-full overflow-hidden rounded-full bg-secondary"
            >
              <div
                class="h-full bg-primary transition-all"
                :style="{ width: `${item.progress}%` }"
              />
            </div>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <button
            v-if="item.status === 'error'"
            type="button"
            :disabled="disabled"
            :aria-label="`Retry ${item.file.name}`"
            class="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
            @click="emit('retry', item.id)"
          >
            <RotateCw class="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
          <button
            type="button"
            :disabled="disabled"
            :aria-label="
              item.status === 'uploading' ? `Cancel ${item.file.name}` : `Remove ${item.file.name}`
            "
            class="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            @click="removeFile(item.id)"
          >
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>
