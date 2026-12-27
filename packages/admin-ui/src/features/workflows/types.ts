import type { VariableOption } from './VariablePicker.vue'
import type { ConditionFieldOption, ConditionGroup } from './ConditionBuilder.vue'

export type FlowNodeKind = 'trigger' | 'message' | 'condition' | 'delay' | 'action'

export type FlowTriggerType =
  'reel_comment' | 'story_reply' | 'dm_keyword' | 'story_mention' | (string & Record<never, never>)

export type FlowDelayUnit = 'seconds' | 'minutes' | 'hours' | 'days'

export type FlowActionType =
  'add_tag' | 'follow_check' | 'assign_agent' | 'webhook' | (string & Record<never, never>)

export interface FlowNodeButton {
  id: string
  label: string
  url?: string
}

export interface FlowNode {
  id: string
  kind: FlowNodeKind
  title: string
  subtitle?: string
  x: number
  y: number
  triggerType?: FlowTriggerType
  keywords?: string[]
  messageText?: string
  buttons?: FlowNodeButton[]
  delayAmount?: number
  delayUnit?: FlowDelayUnit
  actionType?: FlowActionType
  actionValue?: string
  conditionGroup?: ConditionGroup
  settings?: Record<string, string>
}

export interface FlowEdge {
  id: string
  source: string
  target: string
  label?: string
  branch?: 'default' | 'true' | 'false'
}

export interface FlowDefinition {
  id: string
  name: string
  active: boolean
  nodes: FlowNode[]
  edges: FlowEdge[]
}

export type FlowBranch = NonNullable<FlowEdge['branch']>
export interface FlowOption {
  value: string
  label: string
}

export interface FlowSettingField {
  key: string
  label: string
  placeholder?: string
  type?: 'text' | 'textarea' | 'select'
  options?: FlowOption[]
  /** Limit a field to a trigger or action identifier. */
  when?: string
}

export interface FlowPreset {
  triggers?: FlowOption[]
  actions?: FlowOption[]
  variables?: VariableOption[]
  conditionFields?: ConditionFieldOption[]
  palette?: Partial<Record<FlowNodeKind, { label: string; description?: string }>>
  defaults?: Partial<Record<FlowNodeKind, Partial<Omit<FlowNode, 'id' | 'kind' | 'x' | 'y'>>>>
  fields?: Partial<Record<FlowNodeKind, FlowSettingField[]>>
  triggerLabel?: string
  showKeywords?: boolean
  showActionValue?: boolean
  keywordPlaceholder?: string
  messageLabel?: string
  messagePlaceholder?: string
  actionPlaceholder?: string
}
