import { computed, ref, onMounted, onBeforeUnmount, type ComputedRef } from 'vue'
import type { FlowDefinition, FlowEdge } from './types'
import { NODE_APPROX_HEIGHT, NODE_WIDTH, bezierPath, outputPoint } from './layout'
import { edgeBranch } from './graph'

export function useFlowViewport(flow: ComputedRef<FlowDefinition>) {
  const zoom = ref(100)
  const minZoom = ref(25)
  const panX = ref(0)
  const panY = ref(0)

  const viewportRef = ref<HTMLElement | null>(null)
  const viewportSize = ref({ width: 900, height: 600 })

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

  onBeforeUnmount(() => resizeObserver?.disconnect())

  function reset() {
    minZoom.value = 25
    zoom.value = 100
    panX.value = panY.value = 0
  }

  function fitView(nodes = flow.value.nodes) {
    if (!nodes.length) {
      reset()
      return
    }
    const left = Math.min(...nodes.map((n) => n.x))
    const top = Math.min(...nodes.map((n) => n.y))
    const width = Math.max(...nodes.map((n) => n.x)) + NODE_WIDTH - left
    const height = Math.max(...nodes.map((n) => n.y)) + NODE_APPROX_HEIGHT - top
    const size = viewportSize.value
    const ratio = Math.min((size.width - 96) / width, (size.height - 96) / height, 1)
    zoom.value = Math.max(1, Math.floor(ratio * 100))
    minZoom.value = Math.min(25, zoom.value)
    panX.value = (size.width - (width * zoom.value) / 100) / 2 - (left * zoom.value) / 100
    panY.value = (size.height - (height * zoom.value) / 100) / 2 - (top * zoom.value) / 100
  }

  // Viewport Virtualization (culls off-screen nodes when > 20 nodes)
  const visibleNodes = computed(() => {
    const nodes = flow.value.nodes
    if (nodes.length <= 20) return nodes

    const scale = zoom.value / 100
    const overscan = 280
    const left = -panX.value / scale - overscan
    const top = -panY.value / scale - overscan
    const right = (-panX.value + viewportSize.value.width) / scale + overscan
    const bottom = (-panY.value + viewportSize.value.height) / scale + overscan

    return nodes.filter(
      (n) =>
        n.x + NODE_WIDTH >= left &&
        n.x <= right &&
        n.y + NODE_APPROX_HEIGHT >= top &&
        n.y <= bottom,
    )
  })

  const visibleNodeIdSet = computed(() => new Set(visibleNodes.value.map((n) => n.id)))

  // Smooth cubic Bézier curves for edges
  const bezierEdges = computed(() => {
    const nodeMap = new Map(flow.value.nodes.map((n) => [n.id, n]))
    const visibleIds = visibleNodeIdSet.value

    return flow.value.edges
      .map((edge: FlowEdge) => {
        if (
          flow.value.nodes.length > 20 &&
          !visibleIds.has(edge.source) &&
          !visibleIds.has(edge.target)
        ) {
          return null
        }
        const src = nodeMap.get(edge.source)
        const tgt = nodeMap.get(edge.target)
        if (!src || !tgt) return null

        const branch = edgeBranch(src, edge)
        const { x: sx, y: sy } = outputPoint(src, branch)
        const tx = tgt.x + NODE_WIDTH * 0.5
        const ty = tgt.y
        const curve = bezierPath(sx, sy, tx, ty)

        return {
          id: edge.id,
          label: edge.label,
          branch,
          ...curve,
        }
      })
      .filter((e): e is NonNullable<typeof e> => e !== null)
  })

  // Graph bounds for SVG & Minimap
  const graphBounds = computed(() => {
    const nodes = flow.value.nodes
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
    if (!rect.width || !rect.height || event.button !== 0) return
    const ratioX = (event.clientX - rect.left) / rect.width
    const ratioY = (event.clientY - rect.top) / rect.height
    const b = graphBounds.value
    const worldX = b.minX + ratioX * b.width
    const worldY = b.minY + ratioY * b.height
    const scale = zoom.value / 100
    panX.value = Math.round(viewportSize.value.width / 2 - worldX * scale)
    panY.value = Math.round(viewportSize.value.height / 2 - worldY * scale)
  }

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

  function setZoom(
    value: number,
    x = viewportSize.value.width / 2,
    y = viewportSize.value.height / 2,
  ) {
    const next = Math.max(minZoom.value, Math.min(200, value))
    if (![next, x, y].every(Number.isFinite) || next === zoom.value) return
    const ratio = next / zoom.value
    panX.value = x - (x - panX.value) * ratio
    panY.value = y - (y - panY.value) * ratio
    zoom.value = next
  }
  function onWheel(event: WheelEvent) {
    if (!event.deltaY) return
    const rect = viewportRef.value?.getBoundingClientRect()
    if (!rect) return
    const step = zoom.value <= 25 ? 5 : 10
    setZoom(
      zoom.value + (event.deltaY < 0 ? step : -step),
      event.clientX - rect.left,
      event.clientY - rect.top,
    )
  }
  const minimapNodes = computed(() => {
    const b = graphBounds.value
    return flow.value.nodes.map((node) => ({
      id: node.id,
      style: {
        left: ((node.x - b.minX) / b.width) * 100 + '%',
        top: ((node.y - b.minY) / b.height) * 100 + '%',
        width: Math.max(4, (NODE_WIDTH / b.width) * 100) + '%',
        height: Math.max(4, (NODE_APPROX_HEIGHT / b.height) * 100) + '%',
      },
    }))
  })
  return {
    viewportRef,
    minZoom,
    zoom,
    panX,
    panY,
    setZoom,
    fitView,
    reset,
    visibleNodes,
    bezierEdges,
    graphBounds,
    minimapViewportRect,
    minimapNodes,
    onMinimapClick,
    onWheel,
    toWorldCoords,
  }
}
export type FlowViewport = ReturnType<typeof useFlowViewport>
