import { computed, ref, shallowRef } from 'vue'
import type {
  FlowBranch,
  FlowDefinition,
  FlowNode,
  FlowNodeButton,
  FlowNodeKind,
  FlowPreset,
} from './types'
import type { VariableOption } from './VariablePicker.vue'
import { appendNode, connectNodes, removeNodes, edgeBranch, uniqueId } from './graph'
import { autoLayoutFlow, snapValue } from './layout'
import { nodeDefaults } from './presets'

const gridSize = 18

export function useFlowEditor(
  source: () => FlowDefinition,
  emit: (flow: FlowDefinition) => void,
  preset: () => FlowPreset,
) {
  const first = source().nodes[0]
  const selectedNodeIds = ref<string[]>(first ? [first.id] : [])
  const snapToGrid = ref(true)
  const selectedNode = computed(() =>
    source().nodes.find((node) => node.id === selectedNodeIds.value.at(-1)),
  )

  function commit(next: FlowDefinition) {
    if (next !== source()) emit(next)
  }
  function updateFlow(patch: Partial<Pick<FlowDefinition, 'active' | 'name'>>) {
    commit({ ...source(), ...patch })
  }
  function updateNode(id: string, patch: Partial<Omit<FlowNode, 'id' | 'kind'>>) {
    const current = source()
    if (!current.nodes.some((node) => node.id === id)) return
    commit({
      ...current,
      nodes: current.nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
    })
  }
  function addNode(kind: FlowNodeKind) {
    const current = source()
    const last = current.nodes.at(-1)
    const defaults = nodeDefaults(kind, preset())
    const node: FlowNode = {
      ...defaults,
      title: defaults.title ?? kind,
      id: uniqueId('node', current.nodes),
      kind,
      x: snapValue(last?.x ?? 180, gridSize, snapToGrid.value),
      y: snapValue(last ? last.y + 198 : 36, gridSize, snapToGrid.value),
    }
    commit(appendNode(current, node))
    selectedNodeIds.value = [node.id]
  }

  function deleteNodes(ids: string[]) {
    const next = removeNodes(source(), ids)
    if (next === source()) return
    commit(next)
    const remaining = new Set(next.nodes.map((n) => n.id))
    selectedNodeIds.value = selectedNodeIds.value.filter((id) => remaining.has(id))
    if (!selectedNodeIds.value.length && next.nodes[0]) selectedNodeIds.value = [next.nodes[0].id]
  }
  function deleteEdge(id: string) {
    const current = source()
    commit({ ...current, edges: current.edges.filter((edge) => edge.id !== id) })
  }
  function setOutgoingEdge(sourceId: string, targetId: string | null, branch: FlowBranch) {
    commit(connectNodes(source(), sourceId, branch, targetId))
  }
  function getEdgeTarget(node: FlowNode, branch: FlowBranch) {
    return source().edges.find(
      (edge) => edge.source === node.id && edgeBranch(node, edge) === branch,
    )?.target
  }

  function addButtonToMessage(node: FlowNode) {
    const buttons = node.buttons ?? []
    updateNode(node.id, {
      buttons: [
        ...buttons,
        { id: uniqueId('btn', buttons), label: 'Learn More', url: 'https://example.com' },
      ],
    })
  }
  function changeButton(
    node: FlowNode,
    id: string,
    patch: Partial<Pick<FlowNodeButton, 'label' | 'url'>> | null,
  ) {
    const buttons = node.buttons ?? []
    updateNode(node.id, {
      buttons: patch
        ? buttons.map((b) => (b.id === id ? { ...b, ...patch } : b))
        : buttons.filter((b) => b.id !== id),
    })
  }

  function insertVariableIntoMessage(node: FlowNode, variable: VariableOption) {
    const current = node.messageText ?? ''
    updateNode(node.id, {
      messageText:
        current + (current && !current.endsWith(' ') ? ' ' : '') + '{{' + variable.key + '}}',
    })
  }

  function arrange() {
    const current = source()
    const nodes = autoLayoutFlow(current.nodes, current.edges, { gridSize, snap: snapToGrid.value })
    commit({ ...current, nodes })
    return nodes
  }

  // A drag is a local preview. Merge only positions into the latest model on release.
  const preview = shallowRef<Map<string, { x: number; y: number }>>()
  const flow = computed(() => {
    const current = source()
    const positions = preview.value
    if (!positions) return current
    return {
      ...current,
      nodes: current.nodes.map((node) => {
        const position = positions.get(node.id)
        return position ? { ...node, ...position } : node
      }),
    }
  })
  function previewMove(nodes: FlowNode[], dx: number, dy: number) {
    preview.value = new Map(
      nodes.map((node) => [
        node.id,
        {
          x: Math.max(16, snapValue(node.x + dx, gridSize, snapToGrid.value)),
          y: Math.max(16, snapValue(node.y + dy, gridSize, snapToGrid.value)),
        },
      ]),
    )
  }
  function finishMove(save: boolean) {
    if (save && preview.value) commit(flow.value)
    preview.value = undefined
  }
  return {
    selectedNodeIds,
    selectedNode,
    snapToGrid,
    flow,
    updateFlow,
    updateNode,
    addNode,
    deleteNodes,
    deleteEdge,
    setOutgoingEdge,
    getEdgeTarget,
    addButtonToMessage,
    changeButton,
    insertVariableIntoMessage,
    arrange,
    previewMove,
    finishMove,
  }
}
export type FlowEditor = ReturnType<typeof useFlowEditor>
