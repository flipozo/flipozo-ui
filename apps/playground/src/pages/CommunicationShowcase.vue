<script setup lang="ts">
import { computed, ref } from 'vue'
import { Badge, Button, PageHeader } from '@flipozo/admin-ui'
import {
  ChatInboxView,
  type ChatConversation,
  type ChatMessage,
} from '@flipozo/admin-ui/communication'

const conversations = ref<ChatConversation[]>([
  {
    id: 'conv-1',
    name: 'Northwind Studio',
    handle: '@northwind.studio',
    lastMessage: 'Can you send the pricing link?',
    lastMessageAt: '10:42 AM',
    unreadCount: 2,
    channel: 'Instagram',
    status: 'open',
    isAutomated: true,
    online: true,
  },
  {
    id: 'conv-2',
    name: 'Elena Vance',
    handle: '@elenavance',
    lastMessage: 'Uploaded the Q4 invoice PDF.',
    lastMessageAt: 'Yesterday',
    unreadCount: 0,
    channel: 'Instagram',
    status: 'open',
    online: false,
  },
  {
    id: 'conv-3',
    name: 'Billing Escalations',
    handle: '@billing.ops',
    lastMessage: 'Refund #4821 processed.',
    lastMessageAt: 'Dec 12',
    unreadCount: 0,
    channel: 'Meta DM',
    status: 'closed',
    online: true,
  },
])

const activeId = ref<string | number | null>('conv-1')
const activeFilter = ref('all')
const windowExpired = ref(false)

const threads = ref<Record<string, ChatMessage[]>>({
  'conv-1': [
    {
      id: 'm1',
      direction: 'in',
      text: 'LINK',
      createdAt: '10:39 AM',
      context: {
        label: 'Commented LINK on your Reel',
        snippet: 'Autumn UI Kit Launch Teaser',
      },
    },
    {
      id: 'm2',
      direction: 'out',
      text: 'Hey! Here is the direct link to our pricing & setup guide.',
      createdAt: '10:40 AM',
      status: 'read',
      isAutomated: true,
      attachments: [{ id: 'a1', name: 'pricing-guide.pdf', kind: 'file', size: 284_100 }],
    },
    {
      id: 'm3',
      direction: 'out',
      text: 'Let me know if you need a custom seat quote.',
      createdAt: '10:42 AM',
      status: 'failed',
    },
  ],
  'conv-2': [
    {
      id: 'm4',
      direction: 'in',
      text: 'Uploaded the Q4 invoice PDF for your records.',
      createdAt: 'Yesterday',
      attachments: [{ id: 'a2', name: 'q4-invoice.pdf', kind: 'file', size: 152_400 }],
    },
  ],
  'conv-3': [
    {
      id: 'm5',
      direction: 'out',
      text: 'Refund #4821 has been processed.',
      createdAt: 'Dec 12',
      status: 'delivered',
    },
  ],
})

const activeMessages = computed(() =>
  activeId.value !== null ? (threads.value[String(activeId.value)] ?? []) : [],
)

const historyLoaded = ref(false)
function loadEarlier() {
  if (historyLoaded.value || activeId.value !== 'conv-1') return
  const history = [
    'How many seats are included?',
    'The team plan includes five seats.',
    'Can we add individual seats?',
    'Yes, the account owner can add seats at any time.',
    'Can we pay annually?',
    'Yes, both monthly and annual plans are available.',
    'How do we switch plans?',
    'Open Billing under Settings and choose a plan.',
    'Does the plan support multiple projects?',
    'Yes, each team can manage several projects.',
    'Where can I compare prices?',
    'Send LINK to get the pricing guide.',
  ].map((text, i): ChatMessage => ({
    id: 'history-' + i,
    direction: i % 2 ? 'out' : 'in',
    text,
    createdAt: 'Yesterday',
  }))
  threads.value['conv-1'] = [...history, ...threads.value['conv-1']!]
  historyLoaded.value = true
}

function handleSelect(id: string | number) {
  activeId.value = id
}

function handleMarkRead(id: string | number) {
  const target = conversations.value.find((c) => c.id === id)
  if (target) target.unreadCount = 0
}

function handleSend(payload: {
  conversationId: string | number
  text: string
  attachments: File[]
}) {
  const key = String(payload.conversationId)
  const list = threads.value[key] ?? []
  const newMsg: ChatMessage = {
    id: `m-${Date.now()}`,
    direction: 'out',
    text: payload.text || 'Sent attachment(s)',
    createdAt: 'Just now',
    status: 'sent',
    attachments: payload.attachments.map((f, idx) => ({
      id: `att-${Date.now()}-${idx}`,
      name: f.name,
      kind: f.type.startsWith('image/') ? 'image' : f.type.startsWith('video/') ? 'video' : 'file',
      size: f.size,
    })),
  }
  threads.value[key] = [...list, newMsg]
  const target = conversations.value.find((c) => c.id === payload.conversationId)
  if (target) {
    target.lastMessage = newMsg.text ?? ''
    target.lastMessageAt = 'Just now'
  }
}

function handleRetry(messageId: string | number) {
  if (activeId.value === null) return
  const key = String(activeId.value)
  threads.value[key] = (threads.value[key] ?? []).map((m) =>
    m.id === messageId ? { ...m, status: 'delivered' } : m,
  )
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Communication">
      <template #actions>
        <Button variant="outline" @click="windowExpired = !windowExpired">
          {{ windowExpired ? 'Enable 24h Window' : 'Simulate 24h Window Expired' }}
        </Button>
      </template>
    </PageHeader>

    <ChatInboxView
      :conversations="conversations"
      :messages="activeMessages"
      :active-conversation-id="activeId"
      :active-filter="activeFilter"
      :has-more-messages="activeId === 'conv-1' && !historyLoaded"
      :filters="[
        { id: 'all', label: 'All' },
        { id: 'open', label: 'Open' },
        { id: 'closed', label: 'Closed' },
      ]"
      :composer-disabled-reason="
        windowExpired
          ? '24-hour Instagram messaging window has expired. Wait for the user to reply.'
          : undefined
      "
      @select="handleSelect"
      @mark-read="handleMarkRead"
      @load-more="loadEarlier"
      @send="handleSend"
      @retry="handleRetry"
      @filter="activeFilter = $event"
    >
      <template #header-actions="{ conversation }">
        <Badge variant="outline">{{ conversation.status ?? 'open' }}</Badge>
      </template>

      <template #contact-panel="{ conversation }">
        <div class="space-y-4 text-sm">
          <div>
            <p class="text-xs font-medium text-muted-foreground">Contact</p>
            <p class="mt-0.5 font-semibold text-title">{{ conversation.name }}</p>
            <p v-if="conversation.handle" class="text-xs text-muted-foreground">
              {{ conversation.handle }}
            </p>
          </div>
          <div class="border-t border-border pt-3">
            <p class="text-xs font-medium text-muted-foreground">Channel</p>
            <p class="mt-0.5 text-foreground">{{ conversation.channel ?? 'Direct' }}</p>
          </div>
          <div class="border-t border-border pt-3">
            <p class="text-xs font-medium text-muted-foreground">Automation</p>
            <p class="mt-0.5 text-foreground">
              {{ conversation.isAutomated ? 'Reel keyword trigger active' : 'Manual replies only' }}
            </p>
          </div>
        </div>
      </template>
    </ChatInboxView>
  </div>
</template>
