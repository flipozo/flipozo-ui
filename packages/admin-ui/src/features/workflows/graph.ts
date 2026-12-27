import type { FlowDefinition, FlowBranch, FlowNode, FlowEdge } from './types'

export function availableBranches(node: FlowNode): FlowBranch[] {
  return node.kind === 'condition' ? ['true', 'false'] : ['default']
}

export function canTarget(source: string, node: FlowNode) {
  return node.id !== source && node.kind !== 'trigger'
}

export function edgeBranch(node: FlowNode, edge: FlowEdge): FlowBranch {
  // The first output of an older condition may have no branch marker.
  if (node.kind === 'condition' && (!edge.branch || edge.branch === 'default')) return 'true'
  return edge.branch ?? 'default'
}

export function uniqueId(prefix: string, items: { id: string }[]) {
  const ids = new Set(items.map((item) => item.id))
  const base = prefix + '-' + Date.now()
  let id = base
  let i = 1
  while (ids.has(id)) id = base + '-' + i++
  return id
}

export function connectNodes(
  flow: FlowDefinition,
  sourceId: string,
  branch: FlowBranch,
  targetId: string | null,
): FlowDefinition {
  const source = flow.nodes.find((node) => node.id === sourceId)
  if (!source || !availableBranches(source).includes(branch)) return flow
  if (targetId !== null) {
    const target = flow.nodes.find((node) => node.id === targetId)
    if (!target || !canTarget(sourceId, target)) return flow
  }
  const matches = (edge: FlowEdge) =>
    edge.source === sourceId && edgeBranch(source, edge) === branch
  const existing = flow.edges.filter(matches)
  if (targetId === null && !existing.length) return flow
  if (existing.length === 1 && existing[0]!.target === targetId) return flow
  const edges = flow.edges.filter((edge) => !matches(edge))
  if (targetId !== null) {
    const previous = existing[0]
    edges.push(
      previous
        ? { ...previous, target: targetId, branch }
        : {
            id: uniqueId('edge', flow.edges),
            source: sourceId,
            target: targetId,
            branch,
            label: branch === 'true' ? 'Yes' : branch === 'false' ? 'No' : undefined,
          },
    )
  }
  return { ...flow, edges }
}

export function appendNode(flow: FlowDefinition, node: FlowNode): FlowDefinition {
  const last = flow.nodes.at(-1)
  const next = { ...flow, nodes: [...flow.nodes, node] }
  if (!last || !canTarget(last.id, node)) return next
  const open = availableBranches(last).find(
    (branch) =>
      !flow.edges.some((edge) => edge.source === last.id && edgeBranch(last, edge) === branch),
  )
  return open ? connectNodes(next, last.id, open, node.id) : next
}

export function removeNodes(flow: FlowDefinition, ids: string[]): FlowDefinition {
  const remove = new Set(ids)
  for (const node of flow.nodes) if (node.kind === 'trigger') remove.delete(node.id)
  const nodes = flow.nodes.filter((node) => !remove.has(node.id))
  if (nodes.length === flow.nodes.length) return flow
  return {
    ...flow,
    nodes,
    edges: flow.edges.filter((edge) => !remove.has(edge.source) && !remove.has(edge.target)),
  }
}
