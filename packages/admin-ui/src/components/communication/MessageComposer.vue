<script setup lang="ts">
import { ref } from 'vue'
import { Paperclip, Send } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/cn'
import AttachmentChip, { type MessageAttachment } from './AttachmentChip.vue'

const props = withDefaults(
  defineProps<{
    placeholder?: string
    disabled?: boolean
    sending?: boolean
    allowAttachments?: boolean
    class?: string
  }>(),
  {
    placeholder: 'Write a message...',
    disabled: false,
    sending: false,
    allowAttachments: true,
  },
)

const emit = defineEmits<{
  send: [payload: { text: string; files: File[] }]
}>()

const text = ref('')
const files = ref<File[]>([])
const fileInputRef = ref<HTMLInputElement | null>(null)

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files && input.files.length > 0) {
    files.value = [...files.value, ...Array.from(input.files)]
    input.value = ''
  }
}

function removeFile(id: string) {
  const idx = Number(id)
  files.value = files.value.filter((_, i) => i !== idx)
}

function toAttachment(file: File, idx: number): MessageAttachment {
  return { id: String(idx), name: file.name, size: file.size }
}

function submit() {
  const trimmed = text.value.trim()
  if ((!trimmed && files.value.length === 0) || props.disabled || props.sending) return
  emit('send', { text: trimmed, files: [...files.value] })
  text.value = ''
  files.value = []
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    submit()
  }
}
</script>

<template>
  <div :class="cn('rounded-lg border border-border bg-card p-3 space-y-2', props.class)">
    <div v-if="files.length > 0" class="flex flex-wrap gap-1.5">
      <AttachmentChip
        v-for="(file, idx) in files"
        :key="`${file.name}-${idx}`"
        :attachment="toAttachment(file, idx)"
        removable
        @remove="removeFile"
      />
    </div>

    <Textarea
      v-model="text"
      :rows="2"
      :placeholder="placeholder"
      :disabled="disabled || sending"
      class="border-0 px-0 py-1 shadow-none focus-visible:ring-0"
      @keydown="onKeydown"
    />

    <div class="flex items-center justify-between gap-2 border-t border-border pt-2">
      <div>
        <input
          v-if="allowAttachments"
          ref="fileInputRef"
          type="file"
          multiple
          class="sr-only"
          aria-label="Attach files"
          @change="onFileChange"
        />
        <Button
          v-if="allowAttachments"
          variant="ghost"
          size="sm"
          :disabled="disabled || sending"
          aria-label="Attach files"
          @click="fileInputRef?.click()"
        >
          <Paperclip class="h-4 w-4" aria-hidden="true" />
          Attach
        </Button>
      </div>

      <Button
        size="sm"
        :loading="sending"
        :disabled="disabled || (!text.trim() && files.length === 0)"
        @click="submit"
      >
        <Send class="h-3.5 w-3.5" aria-hidden="true" />
        Send
      </Button>
    </div>
  </div>
</template>
