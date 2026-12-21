<script setup lang="ts">
import { computed, ref } from 'vue'
import { AlertCircle, Bot, Check, CheckCheck, Clock, RotateCw } from '@lucide/vue'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/cn'
import AttachmentChip from './AttachmentChip.vue'
import type { ChatAttachment, ChatMessageContext, ChatMessageStatus } from './types'

export type MessageDeliveryStatus = ChatMessageStatus

const props = withDefaults(
  defineProps<{
    id?: string | number
    sender?: string
    content?: string
    text?: string
    timestamp?: string
    createdAt?: string
    direction?: 'in' | 'out' | 'incoming' | 'outgoing'
    status?: ChatMessageStatus
    isAutomated?: boolean
    context?: ChatMessageContext
    avatarUrl?: string
    attachments?: ChatAttachment[]
    class?: string
  }>(),
  {
    direction: 'in',
    isAutomated: false,
    attachments: () => [],
  },
)

const emit = defineEmits<{
  retry: [messageId: string | number]
}>()

const failedImageIds = ref<Set<string | number>>(new Set())
const contextThumbFailed = ref(false)

function markImageFailed(id: string | number) {
  const next = new Set(failedImageIds.value)
  next.add(id)
  failedImageIds.value = next
}

const isOutgoing = computed(() => props.direction === 'out' || props.direction === 'outgoing')
const displayText = computed(() => props.text ?? props.content ?? '')
const displayTime = computed(() => props.createdAt ?? props.timestamp ?? '')
const avatarName = computed(() => props.sender || (isOutgoing.value ? 'You' : 'Contact'))
</script>

<template>
  <div
    :class="cn('flex items-end gap-2.5', isOutgoing ? 'flex-row-reverse' : 'flex-row', props.class)"
  >
    <Avatar :src="avatarUrl" :name="avatarName" size="sm" class="shrink-0" />

    <div :class="cn('flex max-w-[78%] flex-col gap-1', isOutgoing ? 'items-end' : 'items-start')">
      <!-- Optional Context Snippet (e.g. Reel comment trigger) -->
      <div
        v-if="context"
        class="flex max-w-full items-center gap-2 rounded-lg border border-border bg-muted/60 px-2.5 py-1.5 text-xs text-muted-foreground"
      >
        <img
          v-if="context.thumbnailUrl && !contextThumbFailed"
          :src="context.thumbnailUrl"
          :alt="context.label"
          class="h-8 w-8 shrink-0 rounded object-cover border border-border"
          @error="contextThumbFailed = true"
        />
        <div class="min-w-0">
          <p class="truncate font-medium text-foreground">{{ context.label }}</p>
          <p v-if="context.snippet" class="truncate text-[11px] text-muted-foreground">
            {{ context.snippet }}
          </p>
        </div>
      </div>

      <!-- Message Bubble (plain text only, never v-html) -->
      <div
        :class="
          cn(
            'rounded-lg px-3.5 py-2 text-sm',
            isOutgoing
              ? 'bg-primary text-primary-foreground'
              : 'border border-border bg-card text-foreground',
          )
        "
      >
        <p v-if="displayText" class="whitespace-pre-wrap break-words">{{ displayText }}</p>

        <div
          v-if="attachments.length > 0"
          :class="cn('flex flex-wrap gap-1.5', displayText && 'mt-2')"
        >
          <template v-for="att in attachments" :key="att.id">
            <a
              v-if="att.kind === 'image' && att.url && !failedImageIds.has(att.id)"
              :href="att.url"
              target="_blank"
              rel="noopener noreferrer"
              class="block overflow-hidden rounded-lg border border-border bg-card"
            >
              <img
                :src="att.url"
                :alt="att.name"
                class="max-h-40 max-w-[200px] object-contain p-1"
                @error="markImageFailed(att.id)"
              />
            </a>
            <AttachmentChip v-else :attachment="att" />
          </template>
        </div>
      </div>

      <!-- Metadata, Automated Badge & Delivery Status -->
      <div
        class="flex flex-wrap items-center gap-1.5 px-0.5 text-[11px] text-muted-foreground tabular-nums"
      >
        <span v-if="sender">{{ sender }}</span>
        <span v-if="sender && displayTime">·</span>
        <time v-if="displayTime">{{ displayTime }}</time>

        <Badge
          v-if="isAutomated"
          variant="outline"
          class="gap-1 px-1.5 py-0 text-[10px] font-medium"
        >
          <Bot class="h-2.5 w-2.5" aria-hidden="true" />
          Automated
        </Badge>

        <template v-if="isOutgoing && status">
          <Clock
            v-if="status === 'queued' || status === 'sending'"
            class="h-3 w-3"
            :aria-label="status === 'queued' ? 'Queued' : 'Sending'"
          />
          <Check v-else-if="status === 'sent'" class="h-3 w-3" aria-label="Sent" />
          <CheckCheck
            v-else-if="status === 'delivered' || status === 'read'"
            :class="cn('h-3 w-3', status === 'read' && 'text-primary')"
            :aria-label="status === 'read' ? 'Read' : 'Delivered'"
          />
          <span
            v-else-if="status === 'failed'"
            class="inline-flex items-center gap-1 text-destructive"
          >
            <AlertCircle class="h-3 w-3" aria-label="Failed" />
            <span>Failed</span>
            <button
              v-if="id !== undefined"
              type="button"
              class="inline-flex cursor-pointer items-center gap-0.5 font-medium underline hover:opacity-80"
              @click="emit('retry', id)"
            >
              <RotateCw class="h-2.5 w-2.5" aria-hidden="true" />
              Retry
            </button>
          </span>
        </template>
      </div>
    </div>
  </div>
</template>
