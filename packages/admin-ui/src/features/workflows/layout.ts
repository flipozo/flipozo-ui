import type { FlowBranch, FlowEdge, FlowNode } from './types'

export const NODE_WIDTH = 256
export const NODE_APPROX_HEIGHT = 136

export function snapValue(value: number, gridSize: number, enabled = true): number {
  if (!enabled || gridSize <= 1) return Math.round(value)
  return Math.round(value / gridSize) * gridSize
}

export function bezierPath(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
): { d: string; midX: number; midY: number } {
  const dy = Math.abs(ty - sy)
  const curvature = Math.max(48, Math.min(160, dy * 0.5))
  const c1y = sy + curvature
  const c2y = ty - curvature
  const d = `M ${sx} ${sy} C ${sx} ${c1y}, ${tx} ${c2y}, ${tx} ${ty}`
  return {
    d,
    midX: Math.round((sx + tx) / 2),
    midY: Math.round((sy + ty) / 2),
  }
}

export interface AutoLayoutOptions {
  startX?: number
  startY?: number
  horizontalGap?: number
  verticalGap?: number
  gridSize?: number
  snap?: boolean
}

/**
 * Hierarchical DAG auto-layout (longest-path layering + barycenter ordering)
 * in pure TypeScript with cycle protection.
 */
export function autoLayoutFlow(
  nodes: FlowNode[],
  edges: FlowEdge[],
  options: AutoLayoutOptions = {},
): FlowNode[] {
  if (nodes.length === 0) return nodes

  const startX = options.startX ?? 80
  const startY = options.startY ?? 48
  const horizontalGap = options.horizontalGap ?? 300
  const verticalGap = options.verticalGap ?? 210
  const gridSize = options.gridSize ?? 18
  const snap = options.snap ?? true

  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const outgoing = new Map<string, string[]>()
  const inDegree = new Map<string, number>()

  for (const n of nodes) {
    outgoing.set(n.id, [])
    inDegree.set(n.id, 0)
  }

  for (const e of edges) {
    if (!nodeMap.has(e.source) || !nodeMap.has(e.target) || e.source === e.target) continue
    outgoing.get(e.source)!.push(e.target)
    inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1)
  }

  // Roots: triggers first, then any zero-inDegree nodes
  const roots = nodes
    .filter((n) => (inDegree.get(n.id) ?? 0) === 0 || n.kind === 'trigger')
    .map((n) => n.id)
  if (roots.length === 0) roots.push(nodes[0]!.id)

  const layerOf = new Map<string, number>()
  const queue: Array<{ id: string; depth: number; path: Set<string> }> = []

  for (const rootId of new Set(roots)) {
    layerOf.set(rootId, 0)
    queue.push({ id: rootId, depth: 0, path: new Set([rootId]) })
  }

  while (queue.length > 0) {
    const current = queue.shift()!
    const children = outgoing.get(current.id) ?? []
    for (const childId of children) {
      if (current.path.has(childId)) continue // cycle guard
      const nextDepth = current.depth + 1
      const prevDepth = layerOf.get(childId) ?? -1
      if (nextDepth > prevDepth) {
        layerOf.set(childId, nextDepth)
        const nextPath = new Set(current.path)
        nextPath.add(childId)
        queue.push({ id: childId, depth: nextDepth, path: nextPath })
      }
    }
  }

  // Assign any disconnected nodes
  for (const n of nodes) {
    if (!layerOf.has(n.id)) layerOf.set(n.id, 0)
  }

  const layers = new Map<number, FlowNode[]>()
  for (const n of nodes) {
    const layer = layerOf.get(n.id) ?? 0
    const bucket = layers.get(layer) ?? []
    bucket.push(n)
    layers.set(layer, bucket)
  }

  // Barycenter ordering per layer based on parent positions
  const sortedLayerKeys = Array.from(layers.keys()).sort((a, b) => a - b)
  const indexInLayer = new Map<string, number>()
  const parentsOf = new Map<string, string[]>()
  for (const e of edges) {
    const list = parentsOf.get(e.target) ?? []
    list.push(e.source)
    parentsOf.set(e.target, list)
  }

  for (const key of sortedLayerKeys) {
    const bucket = layers.get(key)!
    if (key > 0) {
      bucket.sort((a, b) => {
        const pa = parentsOf.get(a.id) ?? []
        const pb = parentsOf.get(b.id) ?? []
        const avgA =
          pa.length > 0 ? pa.reduce((s, p) => s + (indexInLayer.get(p) ?? 0), 0) / pa.length : 0
        const avgB =
          pb.length > 0 ? pb.reduce((s, p) => s + (indexInLayer.get(p) ?? 0), 0) / pb.length : 0
        return avgA - avgB
      })
    }
    bucket.forEach((n, idx) => indexInLayer.set(n.id, idx))
  }

  const maxColumns = Math.max(...Array.from(layers.values()).map((b) => b.length), 1)
  const totalWidth = (maxColumns - 1) * horizontalGap

  const positioned = new Map<string, { x: number; y: number }>()
  for (const key of sortedLayerKeys) {
    const bucket = layers.get(key)!
    const rowWidth = (bucket.length - 1) * horizontalGap
    const offsetX = startX + Math.round((totalWidth - rowWidth) / 2)
    const y = snapValue(startY + key * verticalGap, gridSize, snap)

    bucket.forEach((n, idx) => {
      const x = snapValue(offsetX + idx * horizontalGap, gridSize, snap)
      positioned.set(n.id, { x, y })
    })
  }

  return nodes.map((n) => {
    const pos = positioned.get(n.id)
    return pos ? { ...n, x: pos.x, y: pos.y } : n
  })
}

export function outputPoint(node: FlowNode, branch: FlowBranch) {
  const ratio = branch === 'true' ? 0.3 : branch === 'false' ? 0.7 : 0.5
  return { x: node.x + NODE_WIDTH * ratio, y: node.y + NODE_APPROX_HEIGHT }
}
