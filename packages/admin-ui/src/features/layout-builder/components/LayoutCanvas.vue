<script setup lang="ts">
import { ref } from 'vue'
import { Copy, EyeOff, Pencil, Plus, Settings, Trash2 } from '@lucide/vue'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { BuilderRow, ElementDefinition } from '../types'

const props = defineProps<{
  rows: BuilderRow[]
  catalog: ElementDefinition[]
  verticalSlots?: boolean
}>()

const emit = defineEmits<{
  openRowSettings: [rowId: string]
  openAddModal: [rowId: string, colKey: string]
  editElement: [rowId: string, colKey: string, elementId: string]
  duplicateElement: [rowId: string, colKey: string, elementId: string]
  deleteElement: [rowId: string, colKey: string, elementId: string]
  moveElement: [
    from: { rowId: string; colKey: string; elementId: string },
    to: { rowId: string; colKey: string },
  ]
}>()

const dragOverSlot = ref<string | null>(null)
let dragState: { rowId: string; colKey: string; elementId: string } | null = null

function getDef(type: string): ElementDefinition | undefined {
  return props.catalog.find((e) => e.type === type)
}

function gridClassForRow(row: BuilderRow): string {
  const n = row.columnKeys.length
  if (n === 4) return 'grid gap-2.5 md:grid-cols-2 lg:grid-cols-4'
  if (n === 3) return 'grid gap-2.5 md:grid-cols-3'
  if (n === 2) return 'grid gap-2.5 md:grid-cols-2'
  return 'grid gap-2.5'
}

function onChipDragStart(rowId: string, colKey: string, elementId: string) {
  dragState = { rowId, colKey, elementId }
}

function onSlotDrop(rowId: string, colKey: string) {
  dragOverSlot.value = null
  const current = dragState
  dragState = null
  if (!current) return
  emit('moveElement', current, { rowId, colKey })
}
</script>

<template>
  <TooltipProvider :delay-duration="0">
    <div class="space-y-3">
      <div
        v-for="row in rows"
        :key="row.id"
        class="relative rounded-lg border border-border bg-card p-3"
      >
        <div class="mb-2.5 flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger>
              <button
                type="button"
                class="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                :aria-label="`${row.name} settings`"
                @click="emit('openRowSettings', row.id)"
              >
                <Settings class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Row settings</TooltipContent>
          </Tooltip>

          <span
            v-if="row.background !== '#ffffff'"
            class="h-2.5 w-2.5 rounded-full border border-border/50"
            :style="{ backgroundColor: row.background }"
            aria-hidden="true"
          />
          <span class="text-xs font-semibold text-title">{{ row.name }}</span>

          <span
            v-if="!row.visibleMobile"
            class="inline-flex items-center gap-1 text-[11px] text-muted-foreground"
          >
            <EyeOff class="h-3 w-3" aria-hidden="true" />
            Hidden on mobile
          </span>
        </div>

        <div :class="gridClassForRow(row)">
          <div
            v-for="colKey in row.columnKeys"
            :key="colKey"
            :class="[
              'flex min-h-[54px] gap-2 rounded-md border border-dashed px-2.5 py-2 transition-colors',
              verticalSlots ? 'flex-col' : 'flex-wrap items-center',
              !verticalSlots && (row.columns[colKey]?.length ?? 0) === 0 && 'justify-center',
              dragOverSlot === `${row.id}-${colKey}`
                ? 'border-primary bg-primary/5'
                : 'border-border bg-muted/40',
            ]"
            @dragover.prevent="dragOverSlot = `${row.id}-${colKey}`"
            @dragleave="dragOverSlot = null"
            @drop="onSlotDrop(row.id, colKey)"
          >
            <div
              v-for="el in row.columns[colKey]"
              :key="el.id"
              draggable="true"
              :class="['group relative', verticalSlots && 'w-fit']"
              @dragstart="onChipDragStart(row.id, colKey, el.id)"
            >
              <div
                class="pointer-events-none absolute -top-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-md bg-foreground px-1 py-0.5 text-background opacity-0 shadow-sm transition-opacity group-hover:pointer-events-auto group-hover:opacity-100"
              >
                <button
                  type="button"
                  class="rounded p-1 hover:bg-white/15 cursor-pointer"
                  aria-label="Edit element"
                  @click.stop="emit('editElement', row.id, colKey, el.id)"
                >
                  <Pencil class="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="rounded p-1 hover:bg-white/15 cursor-pointer"
                  aria-label="Duplicate element"
                  @click.stop="emit('duplicateElement', row.id, colKey, el.id)"
                >
                  <Copy class="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="rounded p-1 hover:bg-white/15 cursor-pointer"
                  aria-label="Delete element"
                  @click.stop="emit('deleteElement', row.id, colKey, el.id)"
                >
                  <Trash2 class="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                class="inline-flex cursor-grab items-center gap-1.5 rounded-md bg-foreground px-2.5 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90 active:cursor-grabbing"
                @click="emit('editElement', row.id, colKey, el.id)"
              >
                <component
                  :is="getDef(el.type)?.icon"
                  v-if="getDef(el.type)"
                  class="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{{ getDef(el.type)?.title ?? el.type }}</span>
              </button>
            </div>

            <Tooltip>
              <TooltipTrigger>
                <button
                  type="button"
                  class="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-card hover:text-foreground cursor-pointer"
                  aria-label="Add element"
                  @click="emit('openAddModal', row.id, colKey)"
                >
                  <Plus class="h-4 w-4" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Add element</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  </TooltipProvider>
</template>
