import { ref, onBeforeUnmount, watch } from 'vue'
import type { FlowBranch, FlowNode } from './types'
import type { FlowViewport } from './useFlowViewport'
import type { FlowEditor } from './useFlowEditor'
import { bezierPath, outputPoint, NODE_WIDTH, NODE_APPROX_HEIGHT } from './layout'

type Point = { x: number; y: number }
type Gesture = { pointerId: number } & (
  | { kind: 'drag'; start: Point; nodes: FlowNode[]; previous: string[]; moved: boolean }
  | { kind: 'pan'; start: Point; pan: Point }
  | { kind: 'select'; start: Point }
  | { kind: 'connect'; start: Point; id: string; branch: FlowBranch }
)
export function useFlowInteractions(editor: FlowEditor, viewport: FlowViewport) {
  const { flow, selectedNodeIds } = editor
  const { panX, panY, zoom, viewportRef, toWorldCoords } = viewport
  const boxSelectMode = ref(false)
  const marqueeBox = ref<(Point & { width: number; height: number }) | null>(null)
  const draftEdge = ref<{ d: string } | null>(null)
  let gesture: Gesture | null = null
  let ignoreClick = false
  let clickTimer: ReturnType<typeof setTimeout> | undefined

  function handleNodeSelect(id: string, additive: boolean) {
    if (ignoreClick) return
    const ids = selectedNodeIds.value
    selectedNodeIds.value = !additive
      ? [id]
      : ids.includes(id)
        ? ids.filter((item) => item !== id)
        : [...ids, id]
  }
  function begin(next: Gesture) {
    gesture = next
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', pointerCancel)
    window.addEventListener('lostpointercapture', pointerCancel)
    window.addEventListener('keydown', escape)
    window.addEventListener('blur', cancel)
    document.addEventListener('visibilitychange', visibility)
  }
  function cleanup() {
    gesture = null
    marqueeBox.value = null
    draftEdge.value = null
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', pointerCancel)
    window.removeEventListener('lostpointercapture', pointerCancel)
    window.removeEventListener('keydown', escape)
    window.removeEventListener('blur', cancel)
    document.removeEventListener('visibilitychange', visibility)
  }
  function cancel() {
    if (!gesture) return
    if (gesture.kind === 'pan') {
      panX.value = gesture.pan.x
      panY.value = gesture.pan.y
    }
    if (gesture.kind === 'drag') selectedNodeIds.value = gesture.previous
    editor.finishMove(false)
    cleanup()
  }
  function escape(event: KeyboardEvent) {
    if (event.key === 'Escape') cancel()
  }
  function pointerCancel(event: PointerEvent) {
    if (gesture?.pointerId === event.pointerId) cancel()
  }
  function visibility() {
    if (document.hidden) cancel()
  }
  function focusOut(event: FocusEvent) {
    if (
      event.relatedTarget instanceof Node &&
      !(event.currentTarget as HTMLElement).contains(event.relatedTarget)
    )
      cancel()
  }
  function onNodeDragStart(id: string, event: PointerEvent) {
    if (gesture || event.button !== 0) return
    const selected = new Set(selectedNodeIds.value)
    if (!selected.has(id)) {
      if (!event.shiftKey && !event.ctrlKey && !event.metaKey) selected.clear()
      selected.add(id)
    }
    begin({
      kind: 'drag',
      previous: selectedNodeIds.value,
      moved: false,
      pointerId: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      nodes: flow.value.nodes.filter((node) => selected.has(node.id)),
    })
  }
  function onConnectStart(id: string, branch: FlowBranch, event: PointerEvent) {
    if (gesture || event.button !== 0) return
    const source = flow.value.nodes.find((node) => node.id === id)
    if (!source) return
    const start = outputPoint(source, branch)
    begin({ kind: 'connect', pointerId: event.pointerId, start, id, branch })
    draftEdge.value = { d: bezierPath(start.x, start.y, start.x, start.y + 20).d }
  }
  function onCanvasPointerDown(event: PointerEvent) {
    if (gesture || event.button > 1) return
    if ((event.target as Element).closest('button,input,select,textarea,[data-node-id]')) return
    viewportRef.value?.focus({ preventScroll: true })
    if (event.button === 1 || (!event.shiftKey && !boxSelectMode.value)) {
      begin({
        kind: 'pan',
        pointerId: event.pointerId,
        start: { x: event.clientX, y: event.clientY },
        pan: { x: panX.value, y: panY.value },
      })
    } else {
      const start = toWorldCoords(event.clientX, event.clientY)
      begin({ kind: 'select', pointerId: event.pointerId, start })
      marqueeBox.value = { ...start, width: 0, height: 0 }
    }
  }
  function move(event: PointerEvent) {
    if (!gesture || event.pointerId !== gesture.pointerId) return
    const { start } = gesture
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y
    switch (gesture.kind) {
      case 'drag': {
        if (!dx && !dy) {
          editor.finishMove(false)
          return
        }
        if (!gesture.moved) {
          selectedNodeIds.value = gesture.nodes.map((node) => node.id)
          gesture.moved = true
        }
        editor.previewMove(gesture.nodes, (dx * 100) / zoom.value, (dy * 100) / zoom.value)
        break
      }
      case 'pan':
        panX.value = gesture.pan.x + dx
        panY.value = gesture.pan.y + dy
        break
      case 'select': {
        const point = toWorldCoords(event.clientX, event.clientY)
        marqueeBox.value = {
          x: Math.min(start.x, point.x),
          y: Math.min(start.y, point.y),
          width: Math.abs(start.x - point.x),
          height: Math.abs(start.y - point.y),
        }
        break
      }
      case 'connect': {
        const point = toWorldCoords(event.clientX, event.clientY)
        draftEdge.value = { d: bezierPath(start.x, start.y, point.x, point.y).d }
      }
    }
  }
  function end(event: PointerEvent) {
    if (!gesture || gesture.pointerId !== event.pointerId) return
    const current = gesture
    const box = marqueeBox.value
    cleanup()
    if (current.kind === 'drag') {
      editor.finishMove(true)
      // The click synthesized on release must not collapse the dragged group.
      if (current.moved) {
        ignoreClick = true
        clearTimeout(clickTimer)
        clickTimer = setTimeout(() => {
          ignoreClick = false
        }, 0)
      }
    }
    if (current.kind === 'select' && box) {
      selectedNodeIds.value = flow.value.nodes
        .filter(
          (n) =>
            n.x + NODE_WIDTH >= box.x &&
            n.x <= box.x + box.width &&
            n.y + NODE_APPROX_HEIGHT >= box.y &&
            n.y <= box.y + box.height,
        )
        .map((n) => n.id)
    }
    if (current.kind === 'connect') {
      const target = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-node-id]')
      if (target?.dataset.nodeId && viewportRef.value?.contains(target))
        editor.setOutgoingEdge(current.id, target.dataset.nodeId, current.branch)
    }
  }
  function onCanvasKeydown(event: KeyboardEvent) {
    if (gesture || !['Delete', 'Backspace'].includes(event.key)) return
    if (
      (event.target as Element).closest(
        'input,textarea,select,[contenteditable=true],[role=combobox]',
      )
    )
      return
    if (selectedNodeIds.value.length) {
      event.preventDefault()
      editor.deleteNodes(selectedNodeIds.value)
    }
  }
  function onWheel(event: WheelEvent) {
    if (!gesture) viewport.onWheel(event)
  }
  watch(
    () => flow.value.id,
    () => {
      cancel()
      const first = flow.value.nodes[0]
      selectedNodeIds.value = first ? [first.id] : []
      viewport.reset()
    },
  )
  onBeforeUnmount(() => {
    cancel()
    clearTimeout(clickTimer)
  })
  return {
    boxSelectMode,
    marqueeBox,
    draftEdge,
    handleNodeSelect,
    onNodeDragStart,
    onConnectStart,
    onCanvasPointerDown,
    onCanvasKeydown,
    focusOut,
    onWheel,
  }
}
