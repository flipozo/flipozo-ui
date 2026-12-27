<script setup lang="ts">
import { computed, useId } from 'vue'
import { BoxSelect, Grid as GridIcon, Maximize2, Play, Plus, Sparkles, X } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import type { ConditionFieldOption } from './ConditionBuilder.vue'
import type { VariableOption } from './VariablePicker.vue'
import FlowNodeCard from './FlowNodeCard.vue'
import FlowInspector from './FlowInspector.vue'
import ZoomControls from './ZoomControls.vue'
import type { FlowDefinition, FlowPreset } from './types'
import { instagramFlowPreset, paletteFor } from './presets'
import { useFlowEditor } from './useFlowEditor'
import { useFlowViewport } from './useFlowViewport'
import { useFlowInteractions } from './useFlowInteractions'

const props = defineProps<{
  modelValue: FlowDefinition
  preset?: FlowPreset
  variables?: VariableOption[]
  conditionFields?: ConditionFieldOption[]
  saving?: boolean
}>()
const emit = defineEmits<{
  'update:modelValue': [flow: FlowDefinition]
  save: [flow: FlowDefinition]
  testRun: [flow: FlowDefinition]
}>()

const markerId = useId()
const activePreset = computed(() => props.preset ?? instagramFlowPreset)
const paletteItems = computed(() => paletteFor(activePreset.value))
const editor = useFlowEditor(
  () => props.modelValue,
  (flow) => emit('update:modelValue', flow),
  () => activePreset.value,
)
const { selectedNodeIds, snapToGrid, addNode, deleteNodes, deleteEdge, updateFlow } = editor
const viewport = useFlowViewport(editor.flow)
const {
  viewportRef,
  zoom,
  minZoom,
  panX,
  panY,
  fitView,
  setZoom,
  visibleNodes,
  bezierEdges,
  graphBounds,
  minimapViewportRect,
  minimapNodes,
  onMinimapClick,
} = viewport
const {
  boxSelectMode,
  marqueeBox,
  draftEdge,
  handleNodeSelect,
  onNodeDragStart,
  onConnectStart,
  onCanvasPointerDown,
  onCanvasKeydown,
  onWheel,
  focusOut,
} = useFlowInteractions(editor, viewport)
function runAutoLayout() {
  fitView(editor.arrange())
}
</script>
<template>
  <div
    class="flex h-[720px] min-h-[540px] flex-col overflow-hidden rounded-lg border border-border bg-card"
    @keydown="onCanvasKeydown"
    @focusout="focusOut"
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
          <BoxSelect class="size-3.5" aria-hidden="true" />
          Select
        </Button>

        <Button
          :variant="snapToGrid ? 'secondary' : 'outline'"
          size="sm"
          :aria-pressed="snapToGrid"
          title="Snap nodes to 18px grid"
          @click="snapToGrid = !snapToGrid"
        >
          <GridIcon class="size-3.5" aria-hidden="true" />
          Snap
        </Button>

        <Button variant="outline" size="sm" @click="runAutoLayout">
          <Sparkles class="size-3.5" aria-hidden="true" />
          Auto Layout
        </Button>

        <Button variant="outline" size="sm" aria-label="Fit view" @click="fitView()">
          <Maximize2 class="size-3.5" aria-hidden="true" />
        </Button>

        <ZoomControls :model-value="zoom" :min="minZoom" @update:model-value="setZoom" />

        <Button variant="outline" size="sm" @click="emit('testRun', modelValue)">
          <Play class="size-3.5" aria-hidden="true" />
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
            class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-foreground"
          >
            <component :is="item.icon" class="size-3.5" aria-hidden="true" />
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
          'relative touch-none overflow-hidden bg-background [background-image:radial-gradient(#d6dae1_1px,transparent_1px)] [background-size:18px_18px] focus-visible:outline-none',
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
            <Plus class="size-3" aria-hidden="true" />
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
                :id="markerId"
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
              :marker-end="`url(#${markerId})`"
            />

            <path
              v-if="draftEdge"
              data-flow-draft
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
              <X class="size-2.5" aria-hidden="true" />
            </button>
          </div>

          <!-- Virtualized Visible Nodes -->
          <FlowNodeCard
            v-for="node in visibleNodes"
            :key="node.id"
            :node="node"
            :preset="activePreset"
            :selected="selectedNodeIds.includes(node.id)"
            @select="handleNodeSelect"
            @delete="(id) => deleteNodes([id])"
            @drag-start="onNodeDragStart"
            @connect-start="onConnectStart"
          />

          <!-- Multi-Node Box Selection Marquee -->
          <div
            v-if="marqueeBox"
            data-flow-selection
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
          <div class="relative size-full">
            <div
              v-for="node in minimapNodes"
              :key="`mm-${node.id}`"
              class="absolute rounded-[2px]"
              :class="selectedNodeIds.includes(node.id) ? 'bg-primary' : 'bg-border'"
              :style="node.style"
            />
            <div
              class="pointer-events-none absolute rounded border border-primary/70 bg-primary/10"
              :style="minimapViewportRect"
            />
          </div>
        </div>
      </div>

      <FlowInspector
        :editor="editor"
        :preset="activePreset"
        :variables="variables ?? activePreset.variables ?? []"
        :condition-fields="conditionFields ?? activePreset.conditionFields ?? []"
      />
    </div>
  </div>
</template>
