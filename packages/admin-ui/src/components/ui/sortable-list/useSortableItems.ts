import { nextTick, ref, watch } from 'vue'

export function useSortableItems<T extends { id: string }>(
  source: () => T[],
  label: (item: T) => string,
  update: (items: T[]) => void,
  disabled: () => boolean = () => false,
  animate = false,
) {
  const draggingId = ref<string | null>(null)
  const dragOverId = ref<string | null>(null)
  const statusText = ref('')
  // A keyed DOM move can blur the active control. Wait for the parent
  // to apply the order and never take focus back from a different control.
  let requestedFocus: HTMLElement | null = null
  watch(
    () => source().map((item) => item.id),
    () => {
      const target = requestedFocus
      requestedFocus = null
      if (!target || target.ownerDocument.activeElement !== target) return
      void nextTick(() => {
        const doc = target.ownerDocument
        if (target.isConnected && doc.activeElement === doc.body) target.focus()
      })
    },
  )
  function moveItem(from: number, to: number, event?: Event) {
    const items = source()
    if (
      disabled() ||
      from === to ||
      from < 0 ||
      from >= items.length ||
      to < 0 ||
      to >= items.length
    )
      return
    const next = [...items]
    const [moved] = next.splice(from, 1)
    if (!moved) return
    next.splice(to, 0, moved)
    const control = event?.currentTarget
    const apply = () => {
      requestedFocus = control instanceof HTMLElement ? control : null
      update(next)
      statusText.value = `Moved ${label(moved)} to position ${to + 1} of ${next.length}`
    }
    if (
      animate &&
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      document.startViewTransition(apply)
    else apply()
  }
  function onDragStart(id: string, event: DragEvent) {
    if (disabled()) return
    draggingId.value = id
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', id)
    }
  }
  function onDragOver(id: string, event: DragEvent) {
    if (disabled() || draggingId.value === null) return
    event.preventDefault()
    dragOverId.value = id
  }
  function onDragEnd() {
    draggingId.value = null
    dragOverId.value = null
  }
  function onDrop(id: string, event: DragEvent) {
    const from = draggingId.value
    onDragEnd()
    if (from === null || disabled()) return
    event.preventDefault()
    const items = source()
    moveItem(
      items.findIndex((item) => item.id === from),
      items.findIndex((item) => item.id === id),
    )
  }
  return {
    draggingId,
    dragOverId,
    statusText,
    moveItem,
    onDragStart,
    onDragOver,
    onDrop,
    onDragEnd,
  }
}
