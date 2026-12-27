import { Clock, GitBranch, MessageSquare, Tag, Zap } from '@lucide/vue'
import type { FlowNode, FlowNodeKind, FlowPreset, FlowOption } from './types'

const kinds = [
  { kind: 'trigger', label: 'Trigger', description: 'Start the workflow', icon: Zap },
  { kind: 'message', label: 'Message', description: 'Send a message', icon: MessageSquare },
  { kind: 'condition', label: 'Condition', description: 'Branch on a condition', icon: GitBranch },
  { kind: 'delay', label: 'Smart Delay', description: 'Wait before next step', icon: Clock },
  { kind: 'action', label: 'Action', description: 'Perform an action', icon: Tag },
] as const

export function paletteFor(preset: FlowPreset) {
  return kinds.map((item) => ({ ...item, ...preset.palette?.[item.kind] }))
}

// Omitted presets keep the original editor. An explicit preset starts with generic labels.
export const instagramFlowPreset: FlowPreset = {
  palette: {
    trigger: { label: 'IG Trigger', description: 'Reel comment, story reply, DM' },
    message: { label: 'Send DM', description: 'Text + quick-reply CTA buttons' },
    condition: { label: 'Condition', description: 'Branch on follower or keyword' },
    action: { label: 'Tag / Action', description: 'Tag contact or call webhook' },
  },
  triggerLabel: 'Instagram Trigger',
  keywordPlaceholder: 'Add keyword (e.g. LINK)',
  messageLabel: 'DM Message',
  messagePlaceholder: 'Write your automated Instagram DM...',
  actionPlaceholder: 'e.g. reel-lead or webhook URL',
  triggers: [
    { value: 'reel_comment', label: 'Reel / Post Comment' },
    { value: 'story_reply', label: 'Story Reply' },
    { value: 'dm_keyword', label: 'Direct Message Keyword' },
    { value: 'story_mention', label: 'Story Mention' },
  ],
  actions: [
    { value: 'add_tag', label: 'Add Tag' },
    { value: 'follow_check', label: 'Verify Follower' },
    { value: 'assign_agent', label: 'Assign to Agent' },
    { value: 'webhook', label: 'Call Webhook' },
  ],
  variables: [
    { key: 'first_name', label: 'First Name', description: 'Instagram user first name' },
    { key: 'username', label: 'IG Handle', description: '@username of the contact' },
    { key: 'comment_text', label: 'Trigger Comment', description: 'Text that triggered the flow' },
    { key: 'reel_url', label: 'Reel URL', description: 'Link to the source Reel' },
  ],
  conditionFields: [
    { value: 'is_follower', label: 'Is Follower' },
    { value: 'comment_keyword', label: 'Comment Keyword' },
    { value: 'has_tag', label: 'Contact Tag' },
    { value: 'dm_window_open', label: '24h Window Open' },
  ],
  defaults: {
    trigger: { title: 'New IG Trigger', triggerType: 'reel_comment', keywords: ['LINK'] },
    message: {
      title: 'Send DM Reply',
      messageText: 'Hey {{first_name}}! Here is the link you requested.',
      buttons: [{ id: 'link', label: 'Open Link', url: 'https://example.com' }],
    },
    condition: {
      title: 'Check Condition',
      conditionGroup: {
        logic: 'and',
        rules: [{ id: 'follower', field: 'is_follower', operator: 'equals', value: 'true' }],
      },
    },
    delay: { title: 'Wait', delayAmount: 5, delayUnit: 'minutes' },
    action: { title: 'Add Contact Tag', actionType: 'add_tag', actionValue: 'reel-lead' },
  },
}

export function nodeDefaults(kind: FlowNodeKind, preset: FlowPreset) {
  const defaults = preset.defaults?.[kind]
  const base: Partial<FlowNode> = {
    title: preset.palette?.[kind]?.label ?? kinds.find((k) => k.kind === kind)!.label,
  }
  if (kind === 'trigger') base.triggerType = preset.triggers?.[0]?.value
  if (kind === 'action') base.actionType = preset.actions?.[0]?.value
  if (kind === 'delay') Object.assign(base, { delayAmount: 5, delayUnit: 'minutes' })
  Object.assign(base, defaults)
  // Presets can be reactive and reused by several builders. Clone nested defaults per node.
  if (base.keywords) base.keywords = [...base.keywords]
  if (base.buttons) base.buttons = base.buttons.map((button) => ({ ...button }))
  if (base.conditionGroup)
    base.conditionGroup = {
      ...base.conditionGroup,
      rules: base.conditionGroup.rules.map((rule) => ({ ...rule })),
    }
  if (base.settings) base.settings = { ...base.settings }
  return base
}

export function nodeOptions(
  node: FlowNode,
  preset: FlowPreset,
): { options: FlowOption[]; value: string } {
  const trigger = node.kind === 'trigger'
  const options = (trigger ? preset.triggers : preset.actions) ?? []
  const selected = trigger ? node.triggerType : node.actionType
  const defaults = preset.defaults
  const value =
    selected ??
    (trigger ? defaults?.trigger?.triggerType : defaults?.action?.actionType) ??
    options[0]?.value ??
    ''
  if (!value || options.some((option) => option.value === value)) return { options, value }
  // Keep unrecognized saved identifiers visible without rewriting the model.
  const legacy = trigger ? instagramFlowPreset.triggers : instagramFlowPreset.actions
  const label = legacy?.find((option) => option.value === value)?.label ?? value
  return { options: [...options, { value, label }], value }
}
