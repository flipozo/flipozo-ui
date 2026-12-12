<script setup lang="ts">
import { ref } from 'vue'
import { File as FileIcon, UploadCloud, X } from '@lucide/vue'
import { formatFileSize } from '@/lib/formatters'
import { cn } from '@/lib/cn'

export interface UploadedFileItem {
  id: string
  file: File
  progress?: number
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
}>()

const dragging = ref(false)
const inputRef = ref<HTMLInputElement | null>(null)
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
  }

  if (validFiles.length === 0) return

  const mapped: UploadedFileItem[] = validFiles.map((file, idx) => ({
    id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
    file,
    progress: 100,
  }))

  const next = props.multiple ? [...props.modelValue, ...mapped] : mapped.slice(0, 1)
  emit('update:modelValue', next)
  emit('files', validFiles)
}

function onDrop(event: DragEvent) {
  dragging.value = false
  handleFiles(event.dataTransfer?.files ?? null)
}

function removeFile(id: string) {
  const next = props.modelValue.filter((item) => item.id !== id)
  emit('update:modelValue', next)
}
</script>

<template>
  <div :class="cn('space-y-3', props.class)">
    <div
      role="button"
      :tabindex="disabled ? -1 : 0"
      aria-label="Drop files here or click to browse"
      :aria-disabled="disabled ? 'true' : undefined"
      :class="
        cn(
          'flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card px-6 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
          dragging && 'border-primary bg-accent/40',
          disabled && 'pointer-events-none opacity-50',
        )
      "
      @click="inputRef?.click()"
      @keydown.enter.prevent="inputRef?.click()"
      @keydown.space.prevent="inputRef?.click()"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <UploadCloud class="mb-2 h-7 w-7 text-muted-foreground" aria-hidden="true" />
      <p class="text-sm font-medium text-foreground">
        Drop files here or click to browse
      </p>
      <p class="mt-1 text-xs text-muted-foreground">
        Max size {{ formatFileSize(maxSizeBytes) }}
        <span v-if="accept"> · Accepted: {{ accept }}</span>
      </p>
      <input
        ref="inputRef"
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
    </div>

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
          <FileIcon class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div class="min-w-0 flex-1">
            <p class="truncate font-medium text-foreground">{{ item.file.name }}</p>
            <p class="text-xs text-muted-foreground">{{ formatFileSize(item.file.size) }}</p>
            <div
              v-if="item.progress !== undefined && item.progress < 100"
              class="mt-1 h-1 w-full overflow-hidden rounded-full bg-secondary"
            >
              <div
                class="h-full bg-primary transition-all"
                :style="{ width: `${item.progress}%` }"
              />
            </div>
          </div>
        </div>
        <button
          type="button"
          :aria-label="`Remove ${item.file.name}`"
          class="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          @click="removeFile(item.id)"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </li>
    </ul>
  </div>
</template>
