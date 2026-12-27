export type ChatAttachmentKind = 'image' | 'video' | 'file'

export interface ChatAttachment {
  id: string | number
  name: string
  kind?: ChatAttachmentKind
  url?: string
  size?: number
}

export interface ChatConversation {
  id: string | number
  name: string
  handle?: string
  avatarUrl?: string
  lastMessage: string
  lastMessageAt?: string
  timestamp?: string
  unreadCount?: number
  channel?: string
  status?: string
  isAutomated?: boolean
  online?: boolean
}

export interface ChatMessageContext {
  label: string
  snippet?: string
  thumbnailUrl?: string
}

export type ChatMessageStatus = 'queued' | 'sending' | 'sent' | 'delivered' | 'read' | 'failed'

export interface ChatMessage {
  id: string | number
  direction: 'in' | 'out' | 'incoming' | 'outgoing'
  text?: string
  content?: string
  sender?: string
  createdAt?: string
  timestamp?: string
  status?: ChatMessageStatus
  isAutomated?: boolean
  context?: ChatMessageContext
  attachments?: ChatAttachment[]
}

export interface ComposerMessage {
  text: string
  files: File[]
}

export interface ChatSendPayload {
  conversationId: ChatConversation['id']
  text: string
  attachments: File[]
}
