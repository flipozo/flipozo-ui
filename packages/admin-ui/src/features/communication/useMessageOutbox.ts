import { computed, inject, provide, shallowReactive, type InjectionKey } from 'vue'
import type { ComposerMessage } from './types'

type Sender = (message: ComposerMessage) => Promise<void>
type Outbox = Map<string | number | undefined, { message: ComposerMessage; failed: boolean }>
const key: InjectionKey<Outbox> = Symbol('Chat outbox')

// Keep pending sends alive across keyed composer remounts within this inbox only.
export function provideMessageOutbox() {
  provide(key, shallowReactive(new Map()))
}

export function useMessageOutbox(props: {
  conversationId?: string | number
  sendMessage?: Sender
}) {
  const shared = inject(key, null)
  const entries: Outbox =
    (props.conversationId !== undefined && shared) || shallowReactive(new Map())
  const outgoing = computed(() => entries.get(props.conversationId))
  async function send(message: ComposerMessage, deliver: Sender) {
    const id = props.conversationId
    if (entries.has(id)) return
    entries.set(id, { message, failed: false })
    try {
      await deliver({ text: message.text, files: [...message.files] })
      entries.delete(id)
    } catch {
      entries.set(id, { message, failed: true })
    }
  }
  function discard() {
    if (outgoing.value?.failed) entries.delete(props.conversationId)
  }
  function retry() {
    const entry = outgoing.value
    if (!entry?.failed || !props.sendMessage) return
    discard()
    return send(entry.message, props.sendMessage)
  }
  return { outgoing, send, retry, discard }
}
