<script setup lang="ts">
import { computed, ref, shallowReactive, watch } from 'vue'
import { ArrowLeft, Bot, MessageSquare } from '@lucide/vue'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/admin'
import { cn } from '@/lib/cn'
import ConversationList, { type ConversationFilterOption } from './ConversationList.vue'
import MessageList from './MessageList.vue'
import { provideMessageOutbox } from './useMessageOutbox'
import MessageComposer from './MessageComposer.vue'
import type { ChatConversation, ChatMessage, ChatSendPayload, ComposerMessage } from './types'

const props = withDefaults(
  defineProps<{
    conversations: ChatConversation[]
    messages: ChatMessage[]
    activeConversationId: string | number | null
    sending?: boolean
    sendMessage?: (message: ChatSendPayload) => Promise<void>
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
  send: [payload: ChatSendPayload]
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
provideMessageOutbox()

const activeConversation = computed(
  () => props.conversations.find((c) => c.id === props.activeConversationId) ?? null,
)

const hasContactPanel = computed(
  () => Boolean(slots['contact-panel']) && Boolean(activeConversation.value),
)

watch(
  () => props.activeConversationId,
  (id) => {
    if (id !== null) mobileShowingThread.value = true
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

const drafts = shallowReactive(new Map<ChatConversation['id'], ComposerMessage>())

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
  const payload = ({ text, files }: ComposerMessage): ChatSendPayload => ({
    conversationId: id,
    text,
    attachments: files,
  })
  const deliver = props.sendMessage
  return {
    key: id,
    conversationId: id,
    sendMessage: deliver ? (message: ComposerMessage) => deliver(payload(message)) : undefined,
    ...draft,
    'onUpdate:text': (text: string) => update({ text }),
    'onUpdate:files': (files: File[]) => update({ files }),
    onSend: (message: ComposerMessage) => emit('send', payload(message)),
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

        <MessageList
          :key="activeConversation.id"
          :messages="messages"
          :name="activeConversation.name"
          :loading="loadingMessages"
          :has-more="hasMoreMessages"
          @load-more="emit('loadMore')"
          @retry="emit('retry', $event)"
        />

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
