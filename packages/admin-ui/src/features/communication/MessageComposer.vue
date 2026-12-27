<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { Clock, Paperclip, Send } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import AttachmentChip from './AttachmentChip.vue'
import { useMessageOutbox } from './useMessageOutbox'
import type { ChatAttachment, ChatAttachmentKind, ComposerMessage } from './types'

const props = withDefaults(
  defineProps<{
    placeholder?: string
    disabled?: boolean
    disabledReason?: string
    sending?: boolean
    conversationId?: string | number
    sendMessage?: (message: ComposerMessage) => Promise<void>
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
  send: [payload: ComposerMessage]
}>()

const text = defineModel<string>('text', { default: '' })
const files = defineModel<File[]>('files', { default: () => [] })
const fileInputRef = ref<HTMLInputElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const { outgoing, send, retry, discard } = useMessageOutbox(props)
const isBlocked = computed(() => props.disabled || Boolean(props.disabledReason))

function resizeTextarea() {
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 144)}px`
}

onMounted(resizeTextarea)

function onTextInput(event: Event) {
  text.value = (event.target as HTMLTextAreaElement).value
  resizeTextarea()
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files && input.files.length > 0) {
    files.value = [...files.value, ...Array.from(input.files)]
    input.value = ''
  }
}

function removeFile(id: string | number) {
  const idx = Number(id)
  files.value = files.value.filter((_, i) => i !== idx)
}

function inferKind(file: File): ChatAttachmentKind {
  if (file.type.startsWith('image/')) return 'image'
  if (file.type.startsWith('video/')) return 'video'
  return 'file'
}

function toAttachment(file: File, idx: number): ChatAttachment {
  return { id: String(idx), name: file.name, kind: inferKind(file), size: file.size }
}

function submit() {
  const trimmed = text.value.trim()
  if ((!trimmed && files.value.length === 0) || isBlocked.value || props.sending || outgoing.value)
    return
  const payload = { text: trimmed, files: [...files.value] }
  text.value = ''
  files.value = []
  if (props.sendMessage) void send(payload, props.sendMessage)
  else emit('send', payload)
  nextTick(() => {
    if (textareaRef.value) textareaRef.value.style.height = 'auto'
  })
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    submit()
  }
}
</script>

<template>
  <div :class="cn('space-y-2', props.class)">
    <div v-if="outgoing?.failed" class="space-y-2 rounded-lg border border-border p-2 text-sm">
      <p role="alert">Message failed to send.</p>
      <p class="line-clamp-2 break-words">{{ outgoing.message.text }}</p>
      <p v-if="outgoing.message.files.length" class="truncate">
        {{ outgoing.message.files.map((file) => file.name).join(', ') }}
      </p>
      <div class="flex gap-2">
        <Button
          type="button"
          size="sm"
          :disabled="isBlocked || sending || !sendMessage"
          @click="retry"
          >Retry send</Button
        >
        <Button type="button" size="sm" variant="outline" @click="discard"
          >Discard failed message</Button
        >
      </div>
    </div>
    <div
      v-if="disabledReason"
      role="status"
      class="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-xs text-muted-foreground"
    >
      <Clock class="size-3.5 shrink-0" aria-hidden="true" />
      <span>{{ disabledReason }}</span>
    </div>

    <div
      :class="
        cn('space-y-2 rounded-lg border border-border bg-card p-3', isBlocked && 'opacity-60')
      "
    >
      <div v-if="files.length > 0" class="flex flex-wrap gap-1.5">
        <AttachmentChip
          v-for="(file, idx) in files"
          :key="`${file.name}-${idx}`"
          :attachment="toAttachment(file, idx)"
          removable
          @remove="removeFile"
        />
      </div>

      <textarea
        ref="textareaRef"
        :value="text"
        rows="2"
        :placeholder="placeholder"
        :disabled="isBlocked || sending"
        class="max-h-36 w-full resize-none overflow-y-auto bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
        @input="onTextInput"
        @keydown="onKeydown"
      />

      <div class="flex items-center justify-between gap-2 border-t border-border pt-2">
        <div class="flex items-center gap-1">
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
            :disabled="isBlocked || sending"
            aria-label="Attach files"
            @click="fileInputRef?.click()"
          >
            <Paperclip class="size-4" aria-hidden="true" />
            Attach
          </Button>
          <slot name="actions" />
        </div>

        <Button
          size="sm"
          :loading="sending || Boolean(outgoing && !outgoing.failed)"
          :disabled="isBlocked || Boolean(outgoing) || (!text.trim() && files.length === 0)"
          @click="submit"
        >
          <Send class="size-3.5" aria-hidden="true" />
          Send
        </Button>
      </div>
    </div>
  </div>
</template>
