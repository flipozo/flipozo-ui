<script setup lang="ts">
import { ref } from 'vue'
import { Button, PageHeader, useToast } from '@flipozo/admin-ui'
import {
  FlowBuilderView,
  autoLayoutFlow,
  type FlowDefinition,
  type FlowEdge,
  type FlowNode,
} from '@flipozo/admin-ui/workflows'

const toast = useToast()
const saving = ref(false)

function createDefaultFlow(): FlowDefinition {
  return {
    id: 'ig-reel-link-flow',
    name: 'Reel Comment → Auto DM',
    active: true,
    nodes: [
      {
        id: 'n-trigger',
        kind: 'trigger',
        title: 'Reel Comment Trigger',
        x: 220,
        y: 36,
        triggerType: 'reel_comment',
        keywords: ['LINK', 'PRICE', 'SEND'],
      },
      {
        id: 'n-cond',
        kind: 'condition',
        title: 'Follower Check',
        x: 220,
        y: 216,
        conditionGroup: {
          logic: 'and',
          rules: [{ id: 'r1', field: 'is_follower', operator: 'equals', value: 'true' }],
        },
      },
      {
        id: 'n-dm-yes',
        kind: 'message',
        title: 'Send Resource DM',
        x: 54,
        y: 432,
        messageText:
          'Hey {{first_name}}! Thanks for following. Here is the guide link you asked for on {{reel_url}}.',
        buttons: [{ id: 'b1', label: 'Get Starter Guide', url: 'https://example.com/guide' }],
      },
      {
        id: 'n-dm-no',
        kind: 'message',
        title: 'Ask to Follow First',
        x: 396,
        y: 432,
        messageText:
          'Hey {{first_name}}! Follow our account and tap below so we can unlock the link.',
        buttons: [{ id: 'b2', label: 'I Followed', url: 'https://instagram.com' }],
      },
    ],
    edges: [
      { id: 'e1', source: 'n-trigger', target: 'n-cond', branch: 'default' },
      { id: 'e2', source: 'n-cond', target: 'n-dm-yes', branch: 'true', label: 'Yes' },
      { id: 'e3', source: 'n-cond', target: 'n-dm-no', branch: 'false', label: 'No' },
    ],
  }
}

function loadLargeGraph() {
  const nodes: FlowNode[] = [
    {
      id: 'lg-0',
      kind: 'trigger',
      title: 'IG Keyword Trigger',
      x: 0,
      y: 0,
      triggerType: 'dm_keyword',
      keywords: ['START', 'INFO'],
    },
  ]
  const edges: FlowEdge[] = []
  const kinds = ['message', 'condition', 'delay', 'action'] as const
  for (let i = 1; i < 60; i++) {
    const kind = kinds[i % kinds.length]!
    const parentIdx = Math.floor((i - 1) / 2)
    const parent = nodes[parentIdx]!
    nodes.push({
      id: `lg-${i}`,
      kind,
      title: `${kind.toUpperCase()} Step ${i}`,
      x: 0,
      y: 0,
      messageText: kind === 'message' ? `Automated follow-up #${i} for {{first_name}}` : undefined,
      delayAmount: kind === 'delay' ? 10 : undefined,
      delayUnit: kind === 'delay' ? 'minutes' : undefined,
      actionType: kind === 'action' ? 'add_tag' : undefined,
      actionValue: kind === 'action' ? `tier-${i % 5}` : undefined,
      conditionGroup:
        kind === 'condition'
          ? {
              logic: 'and',
              rules: [{ id: `r-${i}`, field: 'is_follower', operator: 'equals', value: 'true' }],
            }
          : undefined,
    })
    const branch = parent.kind === 'condition' ? (i % 2 === 1 ? 'true' : 'false') : 'default'
    edges.push({
      id: `lge-${i}`,
      source: parent.id,
      target: `lg-${i}`,
      branch,
      label: branch === 'true' ? 'Yes' : branch === 'false' ? 'No' : undefined,
    })
  }

  flow.value = {
    id: 'ig-60-node-flow',
    name: '60-Node Virtualized Flow',
    active: true,
    nodes: autoLayoutFlow(nodes, edges),
    edges,
  }
  toast.info('Loaded 60-node graph', 'Viewport virtualization and minimap are active.')
}

const flow = ref<FlowDefinition>(createDefaultFlow())

function handleSave(updated: FlowDefinition) {
  saving.value = true
  setTimeout(() => {
    saving.value = false
    toast.success('Flow saved', `Saved "${updated.name}" with ${updated.nodes.length} steps.`)
  }, 400)
}

function handleTestRun(updated: FlowDefinition) {
  toast.info('Test run started', `Simulating "${updated.name}" for @demo.user.`)
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Instagram DM Flow Builder">
      <template #actions>
        <Button variant="outline" @click="flow = createDefaultFlow()">Reset Sample</Button>
        <Button variant="outline" @click="loadLargeGraph">Load 60-Node Graph</Button>
      </template>
    </PageHeader>
    <FlowBuilderView v-model="flow" :saving="saving" @save="handleSave" @test-run="handleTestRun" />
  </div>
</template>
