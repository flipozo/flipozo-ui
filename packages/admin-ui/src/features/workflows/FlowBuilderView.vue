<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  BoxSelect,
  Clock,
  GitBranch,
  Grid as GridIcon,
  Maximize2,
  MessageSquare,
  Play,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  X,
  Zap,
} from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { TagsInput } from '@/components/ui/tags-input'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/components/admin'
import ConditionBuilder, { type ConditionFieldOption } from './ConditionBuilder.vue'
import FlowNodeCard from './FlowNodeCard.vue'
import { NODE_APPROX_HEIGHT, NODE_WIDTH, autoLayoutFlow, bezierPath, snapValue } from './layout'
import VariablePicker, { type VariableOption } from './VariablePicker.vue'
import ZoomControls from './ZoomControls.vue'
import type {
  FlowActionType,
  FlowDefinition,
  FlowDelayUnit,
  FlowEdge,
  FlowNode,
  FlowNodeKind,
  FlowTriggerType,
} from './types'

const GRID_SIZE = 18

const props = withDefaults(
  defineProps<{
    modelValue: FlowDefinition
    variables?: VariableOption[]
    conditionFields?: ConditionFieldOption[]
    saving?: boolean
  }>(),
  {
    variables: () => [
      { key: 'first_name', label: 'First Name', description: 'Instagram user first name' },
      { key: 'username', label: 'IG Handle', description: '@username of the contact' },
      {
        key: 'comment_text',
        label: 'Trigger Comment',
        description: 'Text that triggered the flow',
      },
      { key: 'reel_url', label: 'Reel URL', description: 'Link to the source Reel' },
    ],
    conditionFields: () => [
      { value: 'is_follower', label: 'Is Follower' },
      { value: 'comment_keyword', label: 'Comment Keyword' },
      { value: 'has_tag', label: 'Contact Tag' },
      { value: 'dm_window_open', label: '24h Window Open' },
    ],
    saving: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [flow: FlowDefinition]
  save: [flow: FlowDefinition]
  testRun: [flow: FlowDefinition]
}>()

// Selection, viewport & tool state
const selectedNodeIds = ref<string[]>(
  props.modelValue.nodes[0]?.id ? [props.modelValue.nodes[0].id] : [],
)
const zoom = ref(100)
const panX = ref(0)
const panY = ref(0)
const snapToGrid = ref(true)
const boxSelectMode = ref(false)

const viewportRef = ref<HTMLElement | null>(null)
const viewportSize = ref({ width: 900, height: 600 })

const primarySelectedId = computed(
  () => selectedNodeIds.value[selectedNodeIds.value.length - 1] ?? null,
)
const selectedNode = computed(
  () => props.modelValue.nodes.find((n) => n.id === primarySelectedId.value) ?? null,
)

const paletteItems: Array<{
  kind: FlowNodeKind
  label: string
  description: string
  icon: typeof Zap
}> = [
  { kind: 'trigger', label: 'IG Trigger', description: 'Reel comment, story reply, DM', icon: Zap },
  {
    kind: 'message',
    label: 'Send DM',
    description: 'Text + quick-reply CTA buttons',
    icon: MessageSquare,
  },
  {
    kind: 'condition',
    label: 'Condition',
    description: 'Branch on follower or keyword',
    icon: GitBranch,
  },
  { kind: 'delay', label: 'Smart Delay', description: 'Wait before next step', icon: Clock },
  { kind: 'action', label: 'Tag / Action', description: 'Tag contact or call webhook', icon: Tag },
]

function updateViewportSize() {
  const el = viewportRef.value
  if (!el) return
  if (el.clientWidth > 0 && el.clientHeight > 0) {
    viewportSize.value = { width: el.clientWidth, height: el.clientHeight }
  }
}

let resizeObserver: ResizeObserver | undefined
onMounted(() => {
  updateViewportSize()
  if (typeof ResizeObserver !== 'undefined' && viewportRef.value) {
    resizeObserver = new ResizeObserver(updateViewportSize)
    resizeObserver.observe(viewportRef.value)
  }
})

function updateFlow(patch: Partial<FlowDefinition>) {
  emit('update:modelValue', { ...props.modelValue, ...patch })
}

function updateNode(id: string, patch: Partial<FlowNode>) {
  updateFlow({
    nodes: props.modelValue.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
  })
}

function addNode(kind: FlowNodeKind) {
  const count = props.modelValue.nodes.length
  const last = props.modelValue.nodes[count - 1]
  const id = `node-${Date.now()}-${count}`
  const x = snapValue(last ? last.x : 180, GRID_SIZE, snapToGrid.value)
  const y = snapValue(last ? last.y + 198 : 36, GRID_SIZE, snapToGrid.value)

  const base: FlowNode = {
    id,
    kind,
    title:
      kind === 'trigger'
        ? 'New IG Trigger'
        : kind === 'message'
          ? 'Send DM Reply'
          : kind === 'condition'
            ? 'Check Condition'
            : kind === 'delay'
              ? 'Wait'
              : 'Add Contact Tag',
    x,
    y,
    ...(kind === 'trigger'
      ? { triggerType: 'reel_comment' as FlowTriggerType, keywords: ['LINK'] }
      : {}),
    ...(kind === 'message'
      ? {
          messageText: 'Hey {{first_name}}! Here is the link you requested.',
          buttons: [{ id: `btn-${Date.now()}`, label: 'Open Link', url: 'https://example.com' }],
        }
      : {}),
    ...(kind === 'condition'
      ? {
          conditionGroup: {
            logic: 'and',
            rules: [
              { id: `r-${Date.now()}`, field: 'is_follower', operator: 'equals', value: 'true' },
            ],
          },
        }
      : {}),
    ...(kind === 'delay' ? { delayAmount: 5, delayUnit: 'minutes' as FlowDelayUnit } : {}),
    ...(kind === 'action'
      ? { actionType: 'add_tag' as FlowActionType, actionValue: 'reel-lead' }
      : {}),
  }

  const nextEdges = [...props.modelValue.edges]
  if (last) {
    nextEdges.push({
      id: `edge-${Date.now()}`,
      source: last.id,
      target: id,
      branch: last.kind === 'condition' ? 'true' : 'default',
      label: last.kind === 'condition' ? 'Yes' : undefined,
    })
  }

  updateFlow({
    nodes: [...props.modelValue.nodes, base],
    edges: nextEdges,
  })
  selectedNodeIds.value = [id]
}

function deleteNodes(ids: string[]) {
  const toDelete = new Set(
    ids.filter((id) => props.modelValue.nodes.find((n) => n.id === id)?.kind !== 'trigger'),
  )
  if (toDelete.size === 0) return
  const remaining = props.modelValue.nodes.filter((n) => !toDelete.has(n.id))
  updateFlow({
    nodes: remaining,
    edges: props.modelValue.edges.filter((e) => !toDelete.has(e.source) && !toDelete.has(e.target)),
  })
  selectedNodeIds.value = selectedNodeIds.value.filter((id) => !toDelete.has(id))
  if (selectedNodeIds.value.length === 0 && remaining[0]) {
    selectedNodeIds.value = [remaining[0].id]
  }
}

function deleteEdge(edgeId: string) {
  updateFlow({
    edges: props.modelValue.edges.filter((e) => e.id !== edgeId),
  })
}

function addButtonToMessage(node: FlowNode) {
  const nextButtons = [
    ...(node.buttons ?? []),
    { id: `btn-${Date.now()}`, label: 'Learn More', url: 'https://example.com' },
  ]
  updateNode(node.id, { buttons: nextButtons })
}

function removeButtonFromMessage(node: FlowNode, btnId: string) {
  updateNode(node.id, {
    buttons: (node.buttons ?? []).filter((b) => b.id !== btnId),
  })
}

function insertVariableIntoMessage(node: FlowNode, variable: VariableOption) {
  const current = node.messageText ?? ''
  updateNode(node.id, {
    messageText: `${current}${current && !current.endsWith(' ') ? ' ' : ''}{{${variable.key}}}`,
  })
}

function setOutgoingEdge(
  sourceId: string,
  targetId: string,
  branch: 'default' | 'true' | 'false' = 'default',
) {
  const filtered = props.modelValue.edges.filter(
    (e) => !(e.source === sourceId && (e.branch ?? 'default') === branch),
  )
  if (targetId && targetId !== 'none' && targetId !== sourceId) {
    filtered.push({
      id: `edge-${sourceId}-${branch}-${Date.now()}`,
      source: sourceId,
      target: targetId,
      branch,
      label: branch === 'true' ? 'Yes' : branch === 'false' ? 'No' : undefined,
    })
  }
  updateFlow({ edges: filtered })
}

function getEdgeTarget(sourceId: string, branch: 'default' | 'true' | 'false' = 'default'): string {
  return (
    props.modelValue.edges.find((e) => e.source === sourceId && (e.branch ?? 'default') === branch)
      ?.target ?? 'none'
  )
}

function runAutoLayout() {
  const laidOut = autoLayoutFlow(props.modelValue.nodes, props.modelValue.edges, {
    gridSize: GRID_SIZE,
    snap: snapToGrid.value,
  })
  updateFlow({ nodes: laidOut })
  fitView(laidOut)
}

function fitView(nodesOverride?: FlowNode[]) {
  const list = nodesOverride ?? props.modelValue.nodes
  if (list.length === 0) {
    panX.value = 0
    panY.value = 0
    zoom.value = 100
    return
  }
  const minX = Math.min(...list.map((n) => n.x))
  const minY = Math.min(...list.map((n) => n.y))
  const maxX = Math.max(...list.map((n) => n.x + NODE_WIDTH))
  const maxY = Math.max(...list.map((n) => n.y + NODE_APPROX_HEIGHT))
  const contentW = Math.max(1, maxX - minX)
  const contentH = Math.max(1, maxY - minY)

  const vw = viewportSize.value.width || 900
  const vh = viewportSize.value.height || 600
  const pad = 48
  const rawScale = Math.min((vw - pad * 2) / contentW, (vh - pad * 2) / contentH, 1)
  const nextZoom = Math.max(25, Math.min(100, Math.round((rawScale * 100) / 5) * 5))
  const scale = nextZoom / 100

  zoom.value = nextZoom
  panX.value = Math.round((vw - contentW * scale) / 2 - minX * scale)
  panY.value = Math.round((vh - contentH * scale) / 2 - minY * scale)
}

// Viewport Virtualization (culls off-screen nodes when > 20 nodes)
const visibleNodes = computed(() => {
  const nodes = props.modelValue.nodes
  if (nodes.length <= 20) return nodes

  const scale = zoom.value / 100
  const overscan = 280
  const left = -panX.value / scale - overscan
  const top = -panY.value / scale - overscan
  const right = (-panX.value + viewportSize.value.width) / scale + overscan
  const bottom = (-panY.value + viewportSize.value.height) / scale + overscan

  return nodes.filter(
    (n) =>
      n.x + NODE_WIDTH >= left && n.x <= right && n.y + NODE_APPROX_HEIGHT >= top && n.y <= bottom,
  )
})

const visibleNodeIdSet = computed(() => new Set(visibleNodes.value.map((n) => n.id)))

// Smooth cubic Bézier curves for edges
const bezierEdges = computed(() => {
  const nodeMap = new Map(props.modelValue.nodes.map((n) => [n.id, n]))
  const visibleIds = visibleNodeIdSet.value

  return props.modelValue.edges
    .map((edge: FlowEdge) => {
      if (
        props.modelValue.nodes.length > 20 &&
        !visibleIds.has(edge.source) &&
        !visibleIds.has(edge.target)
      ) {
        return null
      }
      const src = nodeMap.get(edge.source)
      const tgt = nodeMap.get(edge.target)
      if (!src || !tgt) return null

      const portOffsetX =
        src.kind === 'condition'
          ? edge.branch === 'true'
            ? NODE_WIDTH * 0.3
            : edge.branch === 'false'
              ? NODE_WIDTH * 0.7
              : NODE_WIDTH * 0.5
          : NODE_WIDTH * 0.5

      const sx = src.x + portOffsetX
      const sy = src.y + NODE_APPROX_HEIGHT
      const tx = tgt.x + NODE_WIDTH * 0.5
      const ty = tgt.y
      const curve = bezierPath(sx, sy, tx, ty)

      return {
        id: edge.id,
        label: edge.label,
        branch: edge.branch ?? 'default',
        ...curve,
      }
    })
    .filter((e): e is NonNullable<typeof e> => e !== null)
})

// Graph bounds for SVG & Minimap
const graphBounds = computed(() => {
  const nodes = props.modelValue.nodes
  if (nodes.length === 0)
    return { minX: 0, minY: 0, maxX: 1000, maxY: 800, width: 1000, height: 800 }
  const minX = Math.min(0, ...nodes.map((n) => n.x - 100))
  const minY = Math.min(0, ...nodes.map((n) => n.y - 100))
  const maxX = Math.max(1200, ...nodes.map((n) => n.x + NODE_WIDTH + 160))
  const maxY = Math.max(900, ...nodes.map((n) => n.y + NODE_APPROX_HEIGHT + 160))
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY }
})

const minimapViewportRect = computed(() => {
  const scale = zoom.value / 100
  const b = graphBounds.value
  const vx = (-panX.value / scale - b.minX) / b.width
  const vy = (-panY.value / scale - b.minY) / b.height
  const vw = viewportSize.value.width / scale / b.width
  const vh = viewportSize.value.height / scale / b.height
  return {
    left: `${Math.max(0, Math.min(100, vx * 100))}%`,
    top: `${Math.max(0, Math.min(100, vy * 100))}%`,
    width: `${Math.max(6, Math.min(100, vw * 100))}%`,
    height: `${Math.max(6, Math.min(100, vh * 100))}%`,
  }
})

function onMinimapClick(event: MouseEvent) {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const ratioX = (event.clientX - rect.left) / rect.width
  const ratioY = (event.clientY - rect.top) / rect.height
  const b = graphBounds.value
  const worldX = b.minX + ratioX * b.width
  const worldY = b.minY + ratioY * b.height
  const scale = zoom.value / 100
  panX.value = Math.round(viewportSize.value.width / 2 - worldX * scale)
  panY.value = Math.round(viewportSize.value.height / 2 - worldY * scale)
}

// Pointer interactions: Node Drag (multi-node), Pan, Marquee Box Select, Drag-to-Connect
type InteractionMode = 'none' | 'drag-nodes' | 'pan' | 'box-select' | 'connect'
let mode: InteractionMode = 'none'
let dragStartPointer = { x: 0, y: 0 }
let dragStartPositions = new Map<string, { x: number; y: number }>()
let panStart = { x: 0, y: 0 }
let connectSource: {
  nodeId: string
  branch: 'default' | 'true' | 'false'
  sx: number
  sy: number
} | null = null

const marqueeBox = ref<{ x: number; y: number; width: number; height: number } | null>(null)
const draftEdge = ref<{ d: string } | null>(null)

function toWorldCoords(clientX: number, clientY: number): { x: number; y: number } {
  const rect = viewportRef.value?.getBoundingClientRect()
  const scale = zoom.value / 100
  const localX = clientX - (rect?.left ?? 0)
  const localY = clientY - (rect?.top ?? 0)
  return {
    x: (localX - panX.value) / scale,
    y: (localY - panY.value) / scale,
  }
}

function handleNodeSelect(id: string, additive: boolean) {
  if (additive) {
    selectedNodeIds.value = selectedNodeIds.value.includes(id)
      ? selectedNodeIds.value.filter((item) => item !== id)
      : [...selectedNodeIds.value, id]
  } else {
    selectedNodeIds.value = [id]
  }
}

function onNodeDragStart(id: string, event: PointerEvent) {
  if (!selectedNodeIds.value.includes(id)) {
    selectedNodeIds.value = event.shiftKey ? [...selectedNodeIds.value, id] : [id]
  }
  mode = 'drag-nodes'
  dragStartPointer = { x: event.clientX, y: event.clientY }
  dragStartPositions = new Map()
  for (const selId of selectedNodeIds.value) {
    const n = props.modelValue.nodes.find((item) => item.id === selId)
    if (n) dragStartPositions.set(selId, { x: n.x, y: n.y })
  }
  attachWindowPointerListeners()
}

function onConnectStart(
  nodeId: string,
  branch: 'default' | 'true' | 'false',
  _event: PointerEvent,
) {
  const src = props.modelValue.nodes.find((n) => n.id === nodeId)
  if (!src) return
  const portOffsetX =
    src.kind === 'condition'
      ? branch === 'true'
        ? NODE_WIDTH * 0.3
        : branch === 'false'
          ? NODE_WIDTH * 0.7
          : NODE_WIDTH * 0.5
      : NODE_WIDTH * 0.5
  const sx = src.x + portOffsetX
  const sy = src.y + NODE_APPROX_HEIGHT

  mode = 'connect'
  connectSource = { nodeId, branch, sx, sy }
  draftEdge.value = { d: bezierPath(sx, sy, sx, sy + 20).d }
  attachWindowPointerListeners()
}

function onCanvasPointerDown(event: PointerEvent) {
  // Middle mouse, or normal left-drag when not in box-select/shift mode -> pan
  if (event.button === 1 || (!event.shiftKey && !boxSelectMode.value)) {
    mode = 'pan'
    dragStartPointer = { x: event.clientX, y: event.clientY }
    panStart = { x: panX.value, y: panY.value }
    attachWindowPointerListeners()
    return
  }

  // Shift+drag or Box Select mode -> marquee selection
  mode = 'box-select'
  const world = toWorldCoords(event.clientX, event.clientY)
  dragStartPointer = { x: world.x, y: world.y }
  marqueeBox.value = { x: world.x, y: world.y, width: 0, height: 0 }
  attachWindowPointerListeners()
}

function onPointerMove(event: PointerEvent) {
  if (mode === 'drag-nodes') {
    const scale = zoom.value / 100
    const dx = (event.clientX - dragStartPointer.x) / scale
    const dy = (event.clientY - dragStartPointer.y) / scale
    updateFlow({
      nodes: props.modelValue.nodes.map((n) => {
        const start = dragStartPositions.get(n.id)
        if (!start) return n
        return {
          ...n,
          x: Math.max(16, snapValue(start.x + dx, GRID_SIZE, snapToGrid.value)),
          y: Math.max(16, snapValue(start.y + dy, GRID_SIZE, snapToGrid.value)),
        }
      }),
    })
  } else if (mode === 'pan') {
    panX.value = panStart.x + (event.clientX - dragStartPointer.x)
    panY.value = panStart.y + (event.clientY - dragStartPointer.y)
  } else if (mode === 'box-select') {
    const world = toWorldCoords(event.clientX, event.clientY)
    const x = Math.min(dragStartPointer.x, world.x)
    const y = Math.min(dragStartPointer.y, world.y)
    const width = Math.abs(world.x - dragStartPointer.x)
    const height = Math.abs(world.y - dragStartPointer.y)
    marqueeBox.value = { x, y, width, height }
  } else if (mode === 'connect' && connectSource) {
    const world = toWorldCoords(event.clientX, event.clientY)
    draftEdge.value = { d: bezierPath(connectSource.sx, connectSource.sy, world.x, world.y).d }
  }
}

function onPointerUp(event: PointerEvent) {
  if (mode === 'box-select' && marqueeBox.value) {
    const box = marqueeBox.value
    const hitIds = props.modelValue.nodes
      .filter(
        (n) =>
          n.x + NODE_WIDTH >= box.x &&
          n.x <= box.x + box.width &&
          n.y + NODE_APPROX_HEIGHT >= box.y &&
          n.y <= box.y + box.height,
      )
      .map((n) => n.id)
    if (hitIds.length > 0) selectedNodeIds.value = hitIds
    marqueeBox.value = null
  } else if (mode === 'connect' && connectSource) {
    const el = document.elementFromPoint(event.clientX, event.clientY) as HTMLElement | null
    const targetCard = el?.closest('[data-node-id]') as HTMLElement | null
    const targetId = targetCard?.dataset.nodeId
    if (targetId && targetId !== connectSource.nodeId) {
      setOutgoingEdge(connectSource.nodeId, targetId, connectSource.branch)
    }
    draftEdge.value = null
    connectSource = null
  }

  mode = 'none'
  detachWindowPointerListeners()
}

function onWheel(event: WheelEvent) {
  const delta = event.deltaY < 0 ? 10 : -10
  const nextZoom = Math.min(200, Math.max(25, zoom.value + delta))
  if (nextZoom === zoom.value) return

  const rect = viewportRef.value?.getBoundingClientRect()
  const cursorX = event.clientX - (rect?.left ?? 0)
  const cursorY = event.clientY - (rect?.top ?? 0)
  const prevScale = zoom.value / 100
  const nextScale = nextZoom / 100
  const worldX = (cursorX - panX.value) / prevScale
  const worldY = (cursorY - panY.value) / prevScale

  zoom.value = nextZoom
  panX.value = Math.round(cursorX - worldX * nextScale)
  panY.value = Math.round(cursorY - worldY * nextScale)
}

function onCanvasKeydown(event: KeyboardEvent) {
  if (event.key !== 'Delete' && event.key !== 'Backspace') return
  const target = event.target as HTMLElement | null
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  if (selectedNodeIds.value.length > 0) {
    event.preventDefault()
    deleteNodes(selectedNodeIds.value)
  }
}

function attachWindowPointerListeners() {
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
}

function detachWindowPointerListeners() {
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
}

onBeforeUnmount(() => {
  detachWindowPointerListeners()
  resizeObserver?.disconnect()
})
</script>

<template>
  <div
    class="flex h-[720px] min-h-[540px] flex-col overflow-hidden rounded-lg border border-border bg-card"
    @keydown="onCanvasKeydown"
  >
    <!-- Top Toolbar -->
    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5"
    >
      <div class="flex min-w-0 items-center gap-3">
        <Input
          :model-value="modelValue.name"
          aria-label="Flow name"
          class="h-8 w-52 font-medium"
          @update:model-value="updateFlow({ name: $event })"
        />
        <div class="flex items-center gap-2">
          <Switch
            :model-value="modelValue.active"
            aria-label="Flow active status"
            @update:model-value="updateFlow({ active: Boolean($event) })"
          />
          <Badge :variant="modelValue.active ? 'success' : 'outline'">
            {{ modelValue.active ? 'Active' : 'Draft' }}
          </Badge>
        </div>
        <Badge v-if="selectedNodeIds.length > 1" variant="outline" class="tabular-nums">
          {{ selectedNodeIds.length }} selected
        </Badge>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button
          :variant="boxSelectMode ? 'secondary' : 'outline'"
          size="sm"
          :aria-pressed="boxSelectMode"
          title="Box select (or hold Shift + drag)"
          @click="boxSelectMode = !boxSelectMode"
        >
          <BoxSelect class="h-3.5 w-3.5" aria-hidden="true" />
          Select
        </Button>

        <Button
          :variant="snapToGrid ? 'secondary' : 'outline'"
          size="sm"
          :aria-pressed="snapToGrid"
          title="Snap nodes to 18px grid"
          @click="snapToGrid = !snapToGrid"
        >
          <GridIcon class="h-3.5 w-3.5" aria-hidden="true" />
          Snap
        </Button>

        <Button variant="outline" size="sm" @click="runAutoLayout">
          <Sparkles class="h-3.5 w-3.5" aria-hidden="true" />
          Auto Layout
        </Button>

        <Button variant="outline" size="sm" aria-label="Fit view" @click="fitView()">
          <Maximize2 class="h-3.5 w-3.5" aria-hidden="true" />
        </Button>

        <ZoomControls v-model="zoom" />

        <Button variant="outline" size="sm" @click="emit('testRun', modelValue)">
          <Play class="h-3.5 w-3.5" aria-hidden="true" />
          Test Flow
        </Button>
        <Button size="sm" shortcut="⌘S" :loading="saving" @click="emit('save', modelValue)">
          Save
        </Button>
      </div>
    </div>

    <!-- 3-Pane Workspace -->
    <div class="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[220px_1fr_320px]">
      <!-- Left: Node Palette -->
      <aside
        aria-label="Flow nodes palette"
        class="hidden flex-col gap-2 overflow-y-auto border-r border-border bg-card p-3 lg:flex"
      >
        <p class="px-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Add Step
        </p>
        <button
          v-for="item in paletteItems"
          :key="item.kind"
          type="button"
          class="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-card p-2.5 text-left transition-colors hover:bg-muted/50"
          @click="addNode(item.kind)"
        >
          <span
            class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-foreground"
          >
            <component :is="item.icon" class="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div class="min-w-0">
            <p class="text-xs font-semibold text-title">{{ item.label }}</p>
            <p class="text-[11px] text-muted-foreground">{{ item.description }}</p>
          </div>
        </button>

        <div
          class="mt-auto rounded-lg border border-border bg-muted/40 p-2.5 text-[11px] text-muted-foreground"
        >
          Drag canvas to pan · Scroll to zoom · Drag bottom port to connect · Shift+drag for box
          select
        </div>
      </aside>

      <!-- Center: Virtualized Pan/Zoom Canvas -->
      <div
        ref="viewportRef"
        tabindex="0"
        aria-label="Flow canvas"
        :class="[
          'relative overflow-hidden bg-background [background-image:radial-gradient(#d6dae1_1px,transparent_1px)] [background-size:18px_18px] focus-visible:outline-none',
          boxSelectMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing',
        ]"
        @pointerdown="onCanvasPointerDown"
        @wheel.prevent="onWheel"
      >
        <!-- Mobile Quick-Add Bar -->
        <div class="sticky top-2 z-20 mx-3 mt-2 flex flex-wrap gap-1.5 lg:hidden">
          <Button
            v-for="item in paletteItems"
            :key="`m-${item.kind}`"
            variant="outline"
            size="sm"
            @click="addNode(item.kind)"
          >
            <Plus class="h-3 w-3" aria-hidden="true" />
            {{ item.label }}
          </Button>
        </div>

        <!-- Transformed Stage -->
        <div
          class="absolute top-0 left-0 origin-top-left"
          :style="{
            transform: `translate(${panX}px, ${panY}px) scale(${zoom / 100})`,
          }"
        >
          <!-- Smooth Cubic Bézier SVG Edge Layer -->
          <svg
            class="pointer-events-none overflow-visible"
            :width="graphBounds.width"
            :height="graphBounds.height"
          >
            <defs>
              <marker
                id="flow-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
              </marker>
            </defs>

            <path
              v-for="edge in bezierEdges"
              :key="edge.id"
              :d="edge.d"
              fill="none"
              :stroke="
                edge.branch === 'true' ? '#116a53' : edge.branch === 'false' ? '#f04438' : '#94a3b8'
              "
              stroke-width="2"
              marker-end="url(#flow-arrow)"
            />

            <path
              v-if="draftEdge"
              :d="draftEdge.d"
              fill="none"
              stroke="#253241"
              stroke-width="2"
              stroke-dasharray="5 4"
            />
          </svg>

          <!-- Edge Labels & Remove Handles -->
          <div
            v-for="edge in bezierEdges"
            :key="`lbl-${edge.id}`"
            class="group absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground shadow-xs"
            :style="{ left: `${edge.midX}px`, top: `${edge.midY}px` }"
          >
            <span v-if="edge.label">{{ edge.label }}</span>
            <button
              type="button"
              aria-label="Remove connection"
              class="cursor-pointer rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-destructive"
              @click.stop="deleteEdge(edge.id)"
            >
              <X class="h-2.5 w-2.5" aria-hidden="true" />
            </button>
          </div>

          <!-- Virtualized Visible Nodes -->
          <FlowNodeCard
            v-for="node in visibleNodes"
            :key="node.id"
            :node="node"
            :selected="selectedNodeIds.includes(node.id)"
            @select="handleNodeSelect"
            @delete="(id) => deleteNodes([id])"
            @drag-start="onNodeDragStart"
            @connect-start="onConnectStart"
          />

          <!-- Multi-Node Box Selection Marquee -->
          <div
            v-if="marqueeBox"
            class="pointer-events-none absolute rounded border border-primary bg-primary/10"
            :style="{
              left: `${marqueeBox.x}px`,
              top: `${marqueeBox.y}px`,
              width: `${marqueeBox.width}px`,
              height: `${marqueeBox.height}px`,
            }"
          />
        </div>

        <!-- Virtualization Status Pill (shown on large graphs) -->
        <div
          v-if="modelValue.nodes.length > 20"
          class="pointer-events-none absolute top-3 left-3 rounded-md border border-border bg-card/90 px-2 py-1 text-[11px] font-medium text-muted-foreground tabular-nums"
        >
          {{ visibleNodes.length }} / {{ modelValue.nodes.length }} nodes rendered
        </div>

        <!-- Interactive Minimap -->
        <div
          role="region"
          aria-label="Flow minimap"
          class="absolute right-3 bottom-3 z-10 hidden h-28 w-44 cursor-pointer overflow-hidden rounded-lg border border-border bg-card/95 shadow-sm sm:block"
          @pointerdown.stop="onMinimapClick"
        >
          <div class="relative h-full w-full">
            <div
              v-for="node in modelValue.nodes"
              :key="`mm-${node.id}`"
              class="absolute rounded-[2px]"
              :class="selectedNodeIds.includes(node.id) ? 'bg-primary' : 'bg-border'"
              :style="{
                left: `${((node.x - graphBounds.minX) / graphBounds.width) * 100}%`,
                top: `${((node.y - graphBounds.minY) / graphBounds.height) * 100}%`,
                width: `${Math.max(4, (NODE_WIDTH / graphBounds.width) * 100)}%`,
                height: `${Math.max(4, (NODE_APPROX_HEIGHT / graphBounds.height) * 100)}%`,
              }"
            />
            <div
              class="pointer-events-none absolute rounded border border-primary/70 bg-primary/10"
              :style="minimapViewportRect"
            />
          </div>
        </div>
      </div>

      <!-- Right: Node Inspector -->
      <aside
        aria-label="Node properties"
        class="overflow-y-auto border-t border-border bg-card p-4 lg:border-t-0 lg:border-l"
      >
        <template v-if="selectedNode">
          <div class="mb-4 flex items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {{ selectedNode.kind }} Node
              </p>
              <p class="text-sm font-semibold text-title">{{ selectedNode.title }}</p>
            </div>
            <Button
              v-if="selectedNode.kind !== 'trigger'"
              variant="ghost"
              size="icon"
              aria-label="Delete selected node"
              @click="deleteNodes([selectedNode.id])"
            >
              <Trash2 class="h-4 w-4 text-destructive" aria-hidden="true" />
            </Button>
          </div>

          <div class="space-y-4">
            <FormField v-slot="{ id }" label="Step Title">
              <Input
                :id="id"
                :model-value="selectedNode.title"
                @update:model-value="updateNode(selectedNode.id, { title: $event })"
              />
            </FormField>

            <!-- Trigger Config -->
            <template v-if="selectedNode.kind === 'trigger'">
              <FormField label="Instagram Trigger">
                <Select
                  :model-value="selectedNode.triggerType ?? 'reel_comment'"
                  @update:model-value="
                    updateNode(selectedNode.id, { triggerType: $event as FlowTriggerType })
                  "
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="reel_comment">Reel / Post Comment</SelectItem>
                    <SelectItem value="story_reply">Story Reply</SelectItem>
                    <SelectItem value="dm_keyword">Direct Message Keyword</SelectItem>
                    <SelectItem value="story_mention">Story Mention</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>

              <FormField label="Trigger Keywords">
                <TagsInput
                  :model-value="selectedNode.keywords ?? []"
                  placeholder="Add keyword (e.g. LINK)"
                  @update:model-value="updateNode(selectedNode.id, { keywords: $event })"
                />
              </FormField>
            </template>

            <!-- Message Config -->
            <template v-else-if="selectedNode.kind === 'message'">
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-medium text-foreground">DM Message</span>
                  <VariablePicker
                    :variables="variables"
                    @select="insertVariableIntoMessage(selectedNode, $event)"
                  />
                </div>
                <Textarea
                  :model-value="selectedNode.messageText ?? ''"
                  :rows="4"
                  :maxlength="1000"
                  show-count
                  placeholder="Write your automated Instagram DM..."
                  @update:model-value="updateNode(selectedNode.id, { messageText: $event })"
                />
              </div>

              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-medium text-muted-foreground">CTA Buttons</span>
                  <Button variant="outline" size="sm" @click="addButtonToMessage(selectedNode)">
                    <Plus class="h-3 w-3" aria-hidden="true" />
                    Add Button
                  </Button>
                </div>
                <div
                  v-for="btn in selectedNode.buttons ?? []"
                  :key="btn.id"
                  class="space-y-1.5 rounded-lg border border-border p-2.5"
                >
                  <div class="flex items-center gap-1.5">
                    <Input
                      :model-value="btn.label"
                      placeholder="Button label"
                      class="h-8 text-xs"
                      @update:model-value="
                        updateNode(selectedNode.id, {
                          buttons: (selectedNode.buttons ?? []).map((b) =>
                            b.id === btn.id ? { ...b, label: $event } : b,
                          ),
                        })
                      "
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Remove CTA button"
                      @click="removeButtonFromMessage(selectedNode, btn.id)"
                    >
                      <Trash2 class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    </Button>
                  </div>
                  <Input
                    :model-value="btn.url ?? ''"
                    placeholder="https://..."
                    class="h-8 text-xs"
                    @update:model-value="
                      updateNode(selectedNode.id, {
                        buttons: (selectedNode.buttons ?? []).map((b) =>
                          b.id === btn.id ? { ...b, url: $event } : b,
                        ),
                      })
                    "
                  />
                </div>
              </div>
            </template>

            <!-- Condition Config -->
            <template v-else-if="selectedNode.kind === 'condition'">
              <ConditionBuilder
                :model-value="selectedNode.conditionGroup ?? { logic: 'and', rules: [] }"
                :fields="conditionFields"
                @update:model-value="updateNode(selectedNode.id, { conditionGroup: $event })"
              />
            </template>

            <!-- Delay Config -->
            <template v-else-if="selectedNode.kind === 'delay'">
              <div class="grid grid-cols-2 gap-2">
                <FormField v-slot="{ id }" label="Duration">
                  <Input
                    :id="id"
                    type="number"
                    :model-value="selectedNode.delayAmount ?? 5"
                    @update:model-value="
                      updateNode(selectedNode.id, { delayAmount: Number($event) || 1 })
                    "
                  />
                </FormField>
                <FormField label="Unit">
                  <Select
                    :model-value="selectedNode.delayUnit ?? 'minutes'"
                    @update:model-value="
                      updateNode(selectedNode.id, { delayUnit: $event as FlowDelayUnit })
                    "
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="seconds">Seconds</SelectItem>
                      <SelectItem value="minutes">Minutes</SelectItem>
                      <SelectItem value="hours">Hours</SelectItem>
                      <SelectItem value="days">Days</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
            </template>

            <!-- Action Config -->
            <template v-else-if="selectedNode.kind === 'action'">
              <FormField label="Action Type">
                <Select
                  :model-value="selectedNode.actionType ?? 'add_tag'"
                  @update:model-value="
                    updateNode(selectedNode.id, { actionType: $event as FlowActionType })
                  "
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="add_tag">Add Tag</SelectItem>
                    <SelectItem value="follow_check">Verify Follower</SelectItem>
                    <SelectItem value="assign_agent">Assign to Agent</SelectItem>
                    <SelectItem value="webhook">Call Webhook</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
              <FormField v-slot="{ id }" label="Value">
                <Input
                  :id="id"
                  :model-value="selectedNode.actionValue ?? ''"
                  placeholder="e.g. reel-lead or webhook URL"
                  @update:model-value="updateNode(selectedNode.id, { actionValue: $event })"
                />
              </FormField>
            </template>

            <!-- Next Step Connections -->
            <div class="space-y-3 border-t border-border pt-3">
              <p class="text-xs font-medium text-muted-foreground">Next Step</p>
              <template v-if="selectedNode.kind === 'condition'">
                <FormField label="If Yes (True)">
                  <Select
                    :model-value="getEdgeTarget(selectedNode.id, 'true')"
                    @update:model-value="setOutgoingEdge(selectedNode.id, $event, 'true')"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="None" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem
                        v-for="target in modelValue.nodes.filter((n) => n.id !== selectedNode?.id)"
                        :key="`t-${target.id}`"
                        :value="target.id"
                      >
                        {{ target.title }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField label="If No (False)">
                  <Select
                    :model-value="getEdgeTarget(selectedNode.id, 'false')"
                    @update:model-value="setOutgoingEdge(selectedNode.id, $event, 'false')"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="None" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem
                        v-for="target in modelValue.nodes.filter((n) => n.id !== selectedNode?.id)"
                        :key="`f-${target.id}`"
                        :value="target.id"
                      >
                        {{ target.title }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
              </template>
              <FormField v-else label="Connect To">
                <Select
                  :model-value="getEdgeTarget(selectedNode.id, 'default')"
                  @update:model-value="setOutgoingEdge(selectedNode.id, $event, 'default')"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem
                      v-for="target in modelValue.nodes.filter((n) => n.id !== selectedNode?.id)"
                      :key="`d-${target.id}`"
                      :value="target.id"
                    >
                      {{ target.title }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
            </div>
          </div>
        </template>
      </aside>
    </div>
  </div>
</template>
