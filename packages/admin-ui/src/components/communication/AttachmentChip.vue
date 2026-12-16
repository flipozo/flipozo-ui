<script setup lang="ts">
import { Paperclip, X } from '@lucide/vue'
import { formatFileSize } from '@/lib/formatters'
import { cn } from '@/lib/cn'

export interface MessageAttachment {
  id: string
  name: string
  size?: number
  url?: string
}

const props = withDefaults(
  defineProps<{
    attachment: MessageAttachment
    removable?: boolean
    class?: string
  }>(),
  {
    removable: false,
  },
)

const emit = defineEmits<{
  remove: [id: string]
}>()
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs text-foreground',
        props.class,
      )
    "
  >
    <Paperclip class="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <a
      v-if="attachment.url"
      :href="attachment.url"
      target="_blank"
      rel="noopener noreferrer"
      class="truncate font-medium hover:underline"
    >
      {{ attachment.name }}
    </a>
    <span v-else class="truncate font-medium">{{ attachment.name }}</span>
    <span v-if="attachment.size !== undefined" class="shrink-0 text-muted-foreground tabular-nums">
      ({{ formatFileSize(attachment.size) }})
    </span>
    <button
      v-if="removable"
      type="button"
      :aria-label="`Remove ${attachment.name}`"
      class="ml-0.5 cursor-pointer rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
      @click="emit('remove', attachment.id)"
    >
      <X class="h-3 w-3" aria-hidden="true" />
    </button>
  </span>
</template>
