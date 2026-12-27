<script setup lang="ts">
import { computed } from 'vue'
import { Trash2, Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TagsInput } from '@/components/ui/tags-input'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/components/admin'
import ConditionBuilder, { type ConditionFieldOption } from './ConditionBuilder.vue'

import VariablePicker, { type VariableOption } from './VariablePicker.vue'
import type { FlowDelayUnit, FlowPreset } from './types'
import type { FlowEditor } from './useFlowEditor'
import { canTarget, availableBranches } from './graph'
import { nodeOptions, instagramFlowPreset } from './presets'

const props = defineProps<{
  editor: FlowEditor
  preset: FlowPreset
  variables: VariableOption[]
  conditionFields: ConditionFieldOption[]
}>()
const {
  selectedNode,
  deleteNodes,
  updateNode,
  changeButton,
  addButtonToMessage,
  insertVariableIntoMessage,
  setOutgoingEdge,
  getEdgeTarget,
  flow,
} = props.editor
const currentOptions = computed(() =>
  selectedNode.value &&
  (selectedNode.value.kind === 'trigger' || selectedNode.value.kind === 'action')
    ? nodeOptions(selectedNode.value, props.preset)
    : { options: [], value: '' },
)
const conditionOptions = computed(() => {
  const options = [...props.conditionFields]
  for (const rule of selectedNode.value?.conditionGroup?.rules ?? []) {
    if (rule.field && !options.some((field) => field.value === rule.field)) {
      const saved = instagramFlowPreset.conditionFields?.find((field) => field.value === rule.field)
      options.push(saved ?? { label: rule.field, value: rule.field })
    }
  }
  return options
})
const fields = computed(() => {
  const node = selectedNode.value
  if (!node) return []
  return (
    props.preset.fields?.[node.kind]?.filter(
      (field) => !field.when || field.when === currentOptions.value.value,
    ) ?? []
  )
})
function setField(key: string, value: string) {
  const node = selectedNode.value
  if (node) updateNode(node.id, { settings: { ...node.settings, [key]: value } })
}
const targets = computed(() => {
  const node = selectedNode.value
  return node ? flow.value.nodes.filter((target) => canTarget(node.id, target)) : []
})
const links = computed(() => {
  const node = selectedNode.value
  if (!node) return []
  return availableBranches(node).map((branch) => {
    const target = getEdgeTarget(node, branch)
    return {
      branch,
      label:
        branch === 'true' ? 'If Yes (True)' : branch === 'false' ? 'If No (False)' : 'Connect To',
      value: target === undefined ? 'none' : 'node:' + target,
    }
  })
})
</script>
<template>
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
          <Trash2 class="size-4 text-destructive" aria-hidden="true" />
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
          <FormField
            v-if="currentOptions.options.length"
            v-slot="{ id }"
            :label="preset.triggerLabel ?? 'Trigger Type'"
          >
            <Select
              :model-value="currentOptions.value"
              @update:model-value="updateNode(selectedNode.id, { triggerType: $event })"
            >
              <SelectTrigger :id="id"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in currentOptions.options"
                  :key="option.value"
                  :value="option.value"
                  >{{ option.label }}</SelectItem
                >
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            v-if="preset.showKeywords !== false || selectedNode.keywords?.length"
            label="Trigger Keywords"
          >
            <TagsInput
              :model-value="selectedNode.keywords ?? []"
              :placeholder="preset.keywordPlaceholder ?? 'Add keyword'"
              @update:model-value="updateNode(selectedNode.id, { keywords: $event })"
            />
          </FormField>
        </template>

        <!-- Message Config -->
        <template v-else-if="selectedNode.kind === 'message'">
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-medium text-foreground">{{
                preset.messageLabel ?? 'Message'
              }}</span>
              <VariablePicker
                v-if="variables.length"
                :variables="variables"
                @select="insertVariableIntoMessage(selectedNode, $event)"
              />
            </div>
            <Textarea
              :model-value="selectedNode.messageText ?? ''"
              :rows="4"
              :maxlength="1000"
              show-count
              :placeholder="preset.messagePlaceholder ?? 'Write a message...'"
              @update:model-value="updateNode(selectedNode.id, { messageText: $event })"
            />
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-muted-foreground">CTA Buttons</span>
              <Button variant="outline" size="sm" @click="addButtonToMessage(selectedNode)">
                <Plus class="size-3" aria-hidden="true" />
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
                  @update:model-value="changeButton(selectedNode, btn.id, { label: $event })"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Remove CTA button"
                  @click="changeButton(selectedNode, btn.id, null)"
                >
                  <Trash2 class="size-3.5 text-muted-foreground" aria-hidden="true" />
                </Button>
              </div>
              <Input
                :model-value="btn.url ?? ''"
                placeholder="https://..."
                class="h-8 text-xs"
                @update:model-value="changeButton(selectedNode, btn.id, { url: $event })"
              />
            </div>
          </div>
        </template>

        <!-- Condition Config -->
        <template v-else-if="selectedNode.kind === 'condition'">
          <ConditionBuilder
            :model-value="selectedNode.conditionGroup ?? { logic: 'and', rules: [] }"
            :fields="conditionOptions"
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
          <FormField v-if="currentOptions.options.length" v-slot="{ id }" label="Action Type">
            <Select
              :model-value="currentOptions.value"
              @update:model-value="updateNode(selectedNode.id, { actionType: $event })"
            >
              <SelectTrigger :id="id"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in currentOptions.options"
                  :key="option.value"
                  :value="option.value"
                  >{{ option.label }}</SelectItem
                >
              </SelectContent>
            </Select>
          </FormField>
          <FormField
            v-if="preset.showActionValue !== false || selectedNode.actionValue"
            v-slot="{ id }"
            label="Value"
          >
            <Input
              :id="id"
              :model-value="selectedNode.actionValue ?? ''"
              :placeholder="preset.actionPlaceholder ?? 'Action value'"
              @update:model-value="updateNode(selectedNode.id, { actionValue: $event })"
            />
          </FormField>
        </template>

        <FormField v-for="field in fields" :key="field.key" v-slot="{ id }" :label="field.label">
          <Select
            v-if="field.type === 'select'"
            :model-value="selectedNode.settings?.[field.key]"
            @update:model-value="setField(field.key, $event)"
          >
            <SelectTrigger :id="id"><SelectValue :placeholder="field.placeholder" /></SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="option in field.options"
                :key="option.value"
                :value="option.value"
                >{{ option.label }}</SelectItem
              >
            </SelectContent>
          </Select>
          <Textarea
            v-else-if="field.type === 'textarea'"
            :id="id"
            :placeholder="field.placeholder"
            :model-value="selectedNode.settings?.[field.key] ?? ''"
            @update:model-value="setField(field.key, $event)"
          />
          <Input
            v-else
            :id="id"
            :placeholder="field.placeholder"
            :model-value="selectedNode.settings?.[field.key] ?? ''"
            @update:model-value="setField(field.key, $event)"
          />
        </FormField>
        <div class="space-y-3 border-t border-border pt-3">
          <p class="text-xs font-medium text-muted-foreground">Next Step</p>
          <FormField v-for="link in links" :key="link.branch" v-slot="{ id }" :label="link.label">
            <Select
              :model-value="link.value"
              @update:model-value="
                setOutgoingEdge(
                  selectedNode.id,
                  $event === 'none' ? null : $event.slice(5),
                  link.branch,
                )
              "
            >
              <SelectTrigger :id="id"><SelectValue placeholder="None" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem
                  v-for="target in targets"
                  :key="target.id"
                  :value="'node:' + target.id"
                  >{{ target.title }}</SelectItem
                >
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </div>
    </template>
  </aside>
</template>
