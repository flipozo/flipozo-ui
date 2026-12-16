<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PageHeader,
} from '@flipozo/admin-ui'
import {
  AttachmentChip,
  ConversationList,
  MessageBubble,
  MessageComposer,
  type ConversationItem,
  type MessageAttachment,
  type MessageDeliveryStatus,
} from '@flipozo/admin-ui/communication'

interface ThreadMessage {
  id: string
  sender: string
  content: string
  timestamp: string
  direction: 'incoming' | 'outgoing'
  status?: MessageDeliveryStatus
  attachments?: MessageAttachment[]
}

const conversations = ref<ConversationItem[]>([
  {
    id: 'conv-1',
    name: 'Northwind Support',
    lastMessage: 'Can we enable SSO for our staging workspace?',
    timestamp: '10:42 AM',
    unreadCount: 2,
    online: true,
  },
  {
    id: 'conv-2',
    name: 'Elena Vance',
    lastMessage: 'Uploaded the Q4 invoice PDF.',
    timestamp: 'Yesterday',
    unreadCount: 0,
    online: false,
  },
  {
    id: 'conv-3',
    name: 'Billing Escalations',
    lastMessage: 'Refund #4821 processed.',
    timestamp: 'Dec 12',
    unreadCount: 0,
    online: true,
  },
])

const activeId = ref('conv-1')

const threads = ref<Record<string, ThreadMessage[]>>({
  'conv-1': [
    {
      id: 'm1',
      sender: 'Northwind Support',
      content: 'Hi team, can we enable SAML SSO for our staging workspace?',
      timestamp: '10:39 AM',
      direction: 'incoming',
    },
    {
      id: 'm2',
      sender: 'You',
      content: 'Yes! I have attached the metadata setup guide below.',
      timestamp: '10:41 AM',
      direction: 'outgoing',
      status: 'read',
      attachments: [{ id: 'a1', name: 'saml-setup-guide.pdf', size: 284_100 }],
    },
  ],
  'conv-2': [
    {
      id: 'm3',
      sender: 'Elena Vance',
      content: 'Uploaded the Q4 invoice PDF for your records.',
      timestamp: 'Yesterday',
      direction: 'incoming',
      attachments: [{ id: 'a2', name: 'q4-invoice.pdf', size: 152_400 }],
    },
  ],
  'conv-3': [
    {
      id: 'm4',
      sender: 'You',
      content: 'Refund #4821 has been processed.',
      timestamp: 'Dec 12',
      direction: 'outgoing',
      status: 'delivered',
    },
  ],
})

const activeConversation = computed(
  () => conversations.value.find((c) => c.id === activeId.value) ?? conversations.value[0],
)

const activeMessages = computed(() => threads.value[activeId.value] ?? [])

function selectConversation(id: string) {
  activeId.value = id
  const target = conversations.value.find((c) => c.id === id)
  if (target) target.unreadCount = 0
}

function handleSend(payload: { text: string; files: File[] }) {
  const list = threads.value[activeId.value] ?? []
  const newMsg: ThreadMessage = {
    id: `m-${Date.now()}`,
    sender: 'You',
    content: payload.text || 'Sent attachment(s)',
    timestamp: 'Just now',
    direction: 'outgoing',
    status: 'sent',
    attachments: payload.files.map((f, idx) => ({
      id: `att-${Date.now()}-${idx}`,
      name: f.name,
      size: f.size,
    })),
  }
  threads.value[activeId.value] = [...list, newMsg]
  const target = conversations.value.find((c) => c.id === activeId.value)
  if (target) {
    target.lastMessage = newMsg.content
    target.timestamp = 'Just now'
  }
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Communication" />

    <div class="grid gap-6 lg:grid-cols-3">
      <div class="space-y-4">
        <ConversationList
          :model-value="activeId"
          :items="conversations"
          @update:model-value="selectConversation"
        />

        <Card>
          <CardHeader>
            <CardTitle class="text-sm">Attachment Chips</CardTitle>
          </CardHeader>
          <CardContent class="flex flex-wrap gap-2">
            <AttachmentChip :attachment="{ id: 'demo-1', name: 'spec.pdf', size: 412_000 }" />
            <AttachmentChip
              :attachment="{ id: 'demo-2', name: 'export.csv', size: 84_200 }"
              removable
            />
          </CardContent>
        </Card>
      </div>

      <Card class="flex flex-col lg:col-span-2">
        <CardHeader class="border-b border-border">
          <CardTitle>{{ activeConversation?.name }}</CardTitle>
        </CardHeader>
        <CardContent class="flex flex-1 flex-col justify-between gap-4 pt-5">
          <div class="space-y-4">
            <MessageBubble
              v-for="msg in activeMessages"
              :key="msg.id"
              :sender="msg.sender"
              :content="msg.content"
              :timestamp="msg.timestamp"
              :direction="msg.direction"
              :status="msg.status"
              :attachments="msg.attachments"
            />
          </div>

          <MessageComposer @send="handleSend" />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
