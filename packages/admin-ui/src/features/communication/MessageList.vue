<script setup lang="ts">
import { onBeforeUpdate, onMounted, onUpdated, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { LoadingState } from '@/components/admin'
import MessageBubble from './MessageBubble.vue'
import type { ChatMessage } from './types'
defineProps<{ messages: ChatMessage[]; name: string; loading: boolean; hasMore: boolean }>()
const emit = defineEmits<{ loadMore: []; retry: [id: string | number] }>()
const viewport = ref<HTMLElement>()
let first: HTMLElement | undefined
let anchor: HTMLElement | undefined
let offset = 0
let follow = true

onMounted(() => {
  const el = viewport.value
  if (el) el.scrollTop = el.scrollHeight
})

// Measure before Vue patches keyed rows. A history request can change both
// the load button height and the message count in the same render.
onBeforeUpdate(() => {
  const el = viewport.value
  if (!el) return
  const rows = el.querySelectorAll<HTMLElement>('[data-message]')
  first = rows[0]
  follow = !first || el.scrollHeight - el.clientHeight - el.scrollTop <= 48
  const top = el.getBoundingClientRect().top
  // Rows are in visual order. Avoid measuring every row in a long thread.
  let low = 0
  let high = rows.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (rows[middle]!.getBoundingClientRect().bottom <= top) low = middle + 1
    else high = middle
  }
  anchor = rows[low]
  if (anchor) offset = anchor.getBoundingClientRect().top - top
})
onUpdated(() => {
  const el = viewport.value
  if (!el) return
  const prepended = first && el.contains(first) && first !== el.querySelector('[data-message]')
  if (follow && !prepended) el.scrollTop = el.scrollHeight
  else if (anchor && el.contains(anchor)) {
    el.scrollTop += anchor.getBoundingClientRect().top - el.getBoundingClientRect().top - offset
  }
  first = anchor = undefined
})
</script>

<template>
  <div
    ref="viewport"
    role="region"
    aria-label="Messages"
    :aria-busy="loading"
    class="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 [overflow-anchor:none]"
  >
    <div v-if="hasMore" class="flex justify-center">
      <Button variant="outline" size="sm" :disabled="loading" @click="emit('loadMore')">
        {{ loading ? 'Loading older messages…' : 'Load older messages' }}
      </Button>
    </div>
    <LoadingState v-if="loading && !messages.length" :rows="4" />
    <div v-for="msg in messages" :key="msg.id" data-message>
      <MessageBubble
        :id="msg.id"
        :sender="
          msg.sender ?? (msg.direction === 'out' || msg.direction === 'outgoing' ? 'You' : name)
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
    </div>
  </div>
</template>
