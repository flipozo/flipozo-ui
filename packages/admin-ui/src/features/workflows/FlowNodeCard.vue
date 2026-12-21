<script setup lang="ts">
import { computed } from 'vue'
import { Clock, GitBranch, GripVertical, MessageSquare, Tag, Trash2, Zap } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/cn'
import type { FlowNode } from './types'

const props = withDefaults(
  defineProps<{
    node: FlowNode
    selected?: boolean
  }>(),
  {
    selected: false,
  },
)

const emit = defineEmits<{
  select: [id: string, additive: boolean]
  delete: [id: string]
  dragStart: [id: string, event: PointerEvent]
  connectStart: [id: string, branch: 'default' | 'true' | 'false', event: PointerEvent]
}>()

const kindMeta = computed(() => {
  switch (props.node.kind) {
    case 'trigger':
      return {
        label: 'Trigger',
        icon: Zap,
        badgeClass: 'bg-warning-subtle text-warning border-warning/25',
      }
    case 'message':
      return {
        label: 'Send DM',
        icon: MessageSquare,
        badgeClass: 'bg-info-subtle text-info border-border',
      }
    case 'condition':
      return {
        label: 'Condition',
        icon: GitBranch,
        badgeClass: 'bg-muted text-foreground border-border',
      }
    case 'delay':
      return {
        label: 'Delay',
        icon: Clock,
        badgeClass: 'bg-muted text-muted-foreground border-border',
      }
    case 'action':
    default:
      return {
        label: 'Action',
        icon: Tag,
        badgeClass: 'bg-success-subtle text-success border-success/25',
      }
  }
})

const triggerLabels: Record<string, string> = {
  reel_comment: 'Reel / Post Comment',
  story_reply: 'Story Reply',
  dm_keyword: 'DM Keyword',
  story_mention: 'Story Mention',
}

const actionLabels: Record<string, string> = {
  add_tag: 'Add Tag',
  follow_check: 'Verify Follower',
  assign_agent: 'Assign to Agent',
  webhook: 'Call Webhook',
}
</script>

<template>
  <div
    role="button"
    tabindex="0"
    :data-node-id="node.id"
    :aria-pressed="selected"
    :style="{ left: `${node.x}px`, top: `${node.y}px` }"
    :class="
      cn(
        'absolute w-64 select-none rounded-lg border bg-card text-left shadow-xs transition-shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        selected
          ? 'border-primary ring-2 ring-primary/20 shadow-sm'
          : 'border-border hover:border-foreground/40',
      )
    "
    @click.stop="emit('select', node.id, $event.shiftKey || $event.ctrlKey || $event.metaKey)"
    @keydown.enter.prevent="emit('select', node.id, false)"
  >
    <!-- Top Input Port -->
    <span
      v-if="node.kind !== 'trigger'"
      :data-input-node-id="node.id"
      title="Drop connection here"
      class="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-card bg-border transition-transform hover:scale-125 hover:bg-primary"
      aria-hidden="true"
    />

    <!-- Node Header (drag handle) -->
    <div
      class="flex items-center justify-between gap-2 border-b border-border px-3 py-2 cursor-grab active:cursor-grabbing"
      @pointerdown.stop="emit('dragStart', node.id, $event)"
    >
      <div class="flex min-w-0 items-center gap-1.5">
        <GripVertical class="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        <Badge variant="outline" :class="cn('gap-1 px-1.5 py-0 text-[10px]', kindMeta.badgeClass)">
          <component :is="kindMeta.icon" class="h-3 w-3" aria-hidden="true" />
          {{ kindMeta.label }}
        </Badge>
      </div>

      <button
        v-if="node.kind !== 'trigger'"
        type="button"
        :aria-label="`Delete ${node.title}`"
        class="cursor-pointer rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-destructive"
        @click.stop="emit('delete', node.id)"
      >
        <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>

    <!-- Node Body -->
    <div class="space-y-2 p-3 text-xs">
      <p class="truncate text-sm font-semibold text-title">{{ node.title }}</p>

      <template v-if="node.kind === 'trigger'">
        <p class="text-muted-foreground">
          {{ triggerLabels[node.triggerType ?? 'reel_comment'] }}
        </p>
        <div v-if="node.keywords && node.keywords.length > 0" class="flex flex-wrap gap-1">
          <Badge
            v-for="kw in node.keywords"
            :key="kw"
            variant="outline"
            class="px-1.5 py-0 text-[10px]"
          >
            {{ kw }}
          </Badge>
        </div>
      </template>

      <template v-else-if="node.kind === 'message'">
        <p class="line-clamp-3 whitespace-pre-wrap text-foreground">
          {{ node.messageText || 'Configure DM reply...' }}
        </p>
        <div v-if="node.buttons && node.buttons.length > 0" class="space-y-1 pt-1">
          <div
            v-for="btn in node.buttons"
            :key="btn.id"
            class="truncate rounded border border-border bg-muted/50 px-2 py-1 text-center text-[11px] font-medium text-foreground"
          >
            {{ btn.label }}
          </div>
        </div>
      </template>

      <template v-else-if="node.kind === 'condition'">
        <p class="text-muted-foreground">
          Match {{ (node.conditionGroup?.logic ?? 'and').toUpperCase() }} ·
          {{ node.conditionGroup?.rules.length ?? 0 }}
          {{ (node.conditionGroup?.rules.length ?? 0) === 1 ? 'rule' : 'rules' }}
        </p>
        <div class="flex items-center justify-between pt-1 text-[10px] font-medium">
          <span class="rounded bg-success-subtle px-1.5 py-0.5 text-success">Yes</span>
          <span class="rounded bg-destructive-subtle px-1.5 py-0.5 text-destructive">No</span>
        </div>
      </template>

      <template v-else-if="node.kind === 'delay'">
        <p class="text-muted-foreground tabular-nums">
          Wait {{ node.delayAmount ?? 5 }} {{ node.delayUnit ?? 'minutes' }}
        </p>
      </template>

      <template v-else-if="node.kind === 'action'">
        <p class="text-muted-foreground">
          {{ actionLabels[node.actionType ?? 'add_tag'] }}
          <span v-if="node.actionValue" class="font-medium text-foreground">
            · {{ node.actionValue }}
          </span>
        </p>
      </template>
    </div>

    <!-- Bottom Output Port Handles (drag-to-connect) -->
    <template v-if="node.kind === 'condition'">
      <button
        type="button"
        aria-label="Connect Yes branch"
        title="Drag to connect Yes branch"
        class="absolute -bottom-1.5 left-[30%] h-3.5 w-3.5 -translate-x-1/2 cursor-crosshair rounded-full border-2 border-card bg-success transition-transform hover:scale-125"
        @pointerdown.stop="emit('connectStart', node.id, 'true', $event)"
      />
      <button
        type="button"
        aria-label="Connect No branch"
        title="Drag to connect No branch"
        class="absolute -bottom-1.5 left-[70%] h-3.5 w-3.5 -translate-x-1/2 cursor-crosshair rounded-full border-2 border-card bg-destructive transition-transform hover:scale-125"
        @pointerdown.stop="emit('connectStart', node.id, 'false', $event)"
      />
    </template>
    <button
      v-else
      type="button"
      aria-label="Connect next step"
      title="Drag to connect to another node"
      class="absolute -bottom-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 cursor-crosshair rounded-full border-2 border-card bg-primary transition-transform hover:scale-125"
      @pointerdown.stop="emit('connectStart', node.id, 'default', $event)"
    />
  </div>
</template>
