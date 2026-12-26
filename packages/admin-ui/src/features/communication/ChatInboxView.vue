<script setup lang="ts">
import { computed, nextTick, ref, shallowReactive, watch } from 'vue'
import { ArrowLeft, Bot, MessageSquare } from '@lucide/vue'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState, LoadingState } from '@/components/admin'
import { cn } from '@/lib/cn'
import ConversationList, { type ConversationFilterOption } from './ConversationList.vue'
import MessageBubble from './MessageBubble.vue'
import MessageComposer from './MessageComposer.vue'
import type { ChatConversation, ChatMessage } from './types'

const props = withDefaults(
  defineProps<{
    conversations: ChatConversation[]
    messages: ChatMessage[]
    activeConversationId: string | number | null
    sending?: boolean
    loadingMessages?: boolean
    composerDisabledReason?: string
    hasMoreMessages?: boolean
    filters?: ConversationFilterOption[]
    activeFilter?: string
    class?: string
  }>(),
  {
    sending: false,
    loadingMessages: false,
    hasMoreMessages: false,
    filters: () => [],
    activeFilter: 'all',
  },
)

const emit = defineEmits<{
  select: [conversationId: string | number]
  send: [payload: { conversationId: ChatConversation['id']; text: string; attachments: File[] }]
  loadMore: []
  retry: [messageId: string | number]
  markRead: [conversationId: string | number]
  search: [query: string]
  filter: [status: string]
}>()

const slots = defineSlots<{
  'header-actions'?: (props: { conversation: ChatConversation }) => unknown
  'contact-panel'?: (props: { conversation: ChatConversation }) => unknown
  'composer-actions'?: () => unknown
  empty?: () => unknown
}>()

const mobileShowingThread = ref(props.activeConversationId !== null)
const messagesEndRef = ref<HTMLElement | null>(null)

const activeConversation = computed(
  () => props.conversations.find((c) => c.id === props.activeConversationId) ?? null,
)

const hasContactPanel = computed(
  () => Boolean(slots['contact-panel']) && Boolean(activeConversation.value),
)

function scrollToBottom() {
  nextTick(() => {
    const el = messagesEndRef.value
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  })
}

watch(
  () => props.activeConversationId,
  (nextId) => {
    if (nextId !== null && nextId !== undefined) {
      mobileShowingThread.value = true
      scrollToBottom()
    }
  },
)

watch(
  () => props.messages.length,
  (newLen, oldLen) => {
    if (newLen > oldLen) {
      scrollToBottom()
    }
  },
)

function handleSelect(id: string | number) {
  emit('select', id)
  mobileShowingThread.value = true
  const conv = props.conversations.find((c) => c.id === id)
  if (conv && conv.unreadCount && conv.unreadCount > 0) {
    emit('markRead', id)
  }
}

const drafts = shallowReactive(new Map<ChatConversation['id'], { text: string; files: File[] }>())

// Bind the handlers to the composer that owns the draft, even during a thread switch.
const composer = computed(() => {
  if (!activeConversation.value) return null
  const id = activeConversation.value.id
  const draft = drafts.get(id) ?? { text: '', files: [] }
  function update(patch: Partial<typeof draft>) {
    const next = { text: '', files: [], ...drafts.get(id), ...patch }
    if (next.text || next.files.length) drafts.set(id, next)
    else drafts.delete(id)
  }
  return {
    key: id,
    ...draft,
    'onUpdate:text': (text: string) => update({ text }),
    'onUpdate:files': (files: File[]) => update({ files }),
    onSend: ({ text, files }: { text: string; files: File[] }) =>
      emit('send', { conversationId: id, text, attachments: files }),
  }
})
</script>

<template>
  <div
    :class="
      cn(
        'grid h-[640px] min-h-[480px] grid-cols-1 overflow-hidden rounded-lg border border-border bg-card',
        hasContactPanel ? 'lg:grid-cols-[300px_1fr_280px]' : 'lg:grid-cols-[300px_1fr]',
        props.class,
      )
    "
  >
    <!-- Pane 1: Conversation List -->
    <ConversationList
      :items="conversations"
      :model-value="activeConversationId"
      :filters="filters"
      :active-filter="activeFilter"
      :class="
        cn(
          'h-full overflow-hidden rounded-none border-0 lg:border-r lg:border-border',
          mobileShowingThread && activeConversation ? 'hidden lg:flex' : 'flex',
        )
      "
      @update:model-value="handleSelect"
      @search="emit('search', $event)"
      @filter="emit('filter', $event)"
    />

    <!-- Pane 2: Active Thread -->
    <div
      :class="
        cn(
          'flex h-full min-w-0 flex-col overflow-hidden bg-background/40',
          mobileShowingThread && activeConversation ? 'flex' : 'hidden lg:flex',
        )
      "
    >
      <template v-if="activeConversation">
        <!-- Pinned Thread Header -->
        <div
          class="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 py-3"
        >
          <div class="flex min-w-0 items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Back to conversations"
              class="lg:hidden"
              @click="mobileShowingThread = false"
            >
              <ArrowLeft class="size-4" aria-hidden="true" />
            </Button>

            <Avatar
              :src="activeConversation.avatarUrl"
              :name="activeConversation.name"
              size="md"
              class="shrink-0"
            />

            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <p class="truncate text-sm font-semibold text-title">
                  {{ activeConversation.name }}
                </p>
                <Badge v-if="activeConversation.channel" variant="outline" class="text-[10px]">
                  {{ activeConversation.channel }}
                </Badge>
                <Badge
                  v-if="activeConversation.isAutomated"
                  variant="outline"
                  class="gap-1 text-[10px]"
                >
                  <Bot class="size-2.5" aria-hidden="true" />
                  Automated
                </Badge>
              </div>
              <p v-if="activeConversation.handle" class="truncate text-xs text-muted-foreground">
                {{ activeConversation.handle }}
              </p>
            </div>
          </div>

          <div v-if="$slots['header-actions']" class="flex shrink-0 items-center gap-2">
            <slot name="header-actions" :conversation="activeConversation" />
          </div>
        </div>

        <!-- Scrollable Message List -->
        <div class="flex-1 space-y-4 overflow-y-auto p-4">
          <div v-if="hasMoreMessages" class="flex justify-center">
            <Button
              variant="outline"
              size="sm"
              :disabled="loadingMessages"
              @click="emit('loadMore')"
            >
              Load older messages
            </Button>
          </div>

          <LoadingState v-if="loadingMessages" :rows="4" />

          <template v-else>
            <MessageBubble
              v-for="msg in messages"
              :id="msg.id"
              :key="msg.id"
              :sender="
                msg.sender ??
                (msg.direction === 'out' || msg.direction === 'outgoing'
                  ? 'You'
                  : activeConversation.name)
              "
              :text="msg.text ?? msg.content"
              :created-at="msg.createdAt ?? msg.timestamp"
              :direction="msg.direction"
              :status="msg.status"
              :is-automated="msg.isAutomated"
              :context="msg.context"
              :attachments="msg.attachments"
              @retry="emit('retry', $event)"
            />
          </template>

          <div ref="messagesEndRef" />
        </div>

        <!-- Pinned Composer -->
        <div class="shrink-0 border-t border-border bg-card p-3">
          <MessageComposer
            v-if="composer"
            v-bind="composer"
            :sending="sending"
            :disabled-reason="composerDisabledReason"
            class="border-0 p-0"
          >
            <template v-if="$slots['composer-actions']" #actions>
              <slot name="composer-actions" />
            </template>
          </MessageComposer>
        </div>
      </template>

      <div v-else class="flex flex-1 items-center justify-center p-6">
        <slot name="empty">
          <EmptyState
            title="Select a conversation"
            description="Choose a conversation from the list to view messages and reply."
          >
            <template #icon>
              <MessageSquare class="size-6 text-muted-foreground" aria-hidden="true" />
            </template>
          </EmptyState>
        </slot>
      </div>
    </div>

    <!-- Pane 3: Optional Contact Panel -->
    <aside
      v-if="hasContactPanel && activeConversation"
      aria-label="Contact details"
      class="hidden h-full overflow-y-auto border-l border-border bg-card p-4 lg:block"
    >
      <slot name="contact-panel" :conversation="activeConversation" />
    </aside>
  </div>
</template>
