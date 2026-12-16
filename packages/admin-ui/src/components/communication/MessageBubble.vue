<script setup lang="ts">
import { computed } from 'vue'
import { Check, CheckCheck, Clock, AlertCircle } from '@lucide/vue'
import { Avatar } from '@/components/ui/avatar'
import { cn } from '@/lib/cn'
import AttachmentChip, { type MessageAttachment } from './AttachmentChip.vue'

export type MessageDeliveryStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed'

const props = withDefaults(
  defineProps<{
    sender: string
    content: string
    timestamp: string
    direction?: 'incoming' | 'outgoing'
    status?: MessageDeliveryStatus
    avatarUrl?: string
    attachments?: MessageAttachment[]
    class?: string
  }>(),
  {
    direction: 'incoming',
    attachments: () => [],
  },
)

const isOutgoing = computed(() => props.direction === 'outgoing')
</script>

<template>
  <div
    :class="
      cn('flex items-end gap-2.5', isOutgoing ? 'flex-row-reverse' : 'flex-row', props.class)
    "
  >
    <Avatar :src="avatarUrl" :name="sender" size="sm" class="shrink-0" />

    <div :class="cn('flex max-w-[75%] flex-col gap-1', isOutgoing ? 'items-end' : 'items-start')">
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
        <p class="whitespace-pre-wrap break-words">{{ content }}</p>
        <div v-if="attachments.length > 0" class="mt-2 flex flex-wrap gap-1.5">
          <AttachmentChip
            v-for="att in attachments"
            :key="att.id"
            :attachment="att"
          />
        </div>
      </div>

      <div class="flex items-center gap-1.5 px-0.5 text-[11px] text-muted-foreground tabular-nums">
        <span>{{ sender }}</span>
        <span>·</span>
        <time>{{ timestamp }}</time>
        <template v-if="isOutgoing && status">
          <Clock v-if="status === 'sending'" class="h-3 w-3" aria-label="Sending" />
          <Check v-else-if="status === 'sent'" class="h-3 w-3" aria-label="Sent" />
          <CheckCheck
            v-else-if="status === 'delivered' || status === 'read'"
            :class="cn('h-3 w-3', status === 'read' && 'text-primary')"
            :aria-label="status === 'read' ? 'Read' : 'Delivered'"
          />
          <AlertCircle
            v-else-if="status === 'failed'"
            class="h-3 w-3 text-destructive"
            aria-label="Failed"
          />
        </template>
      </div>
    </div>
  </div>
</template>
