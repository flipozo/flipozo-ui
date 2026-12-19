import type { ConditionGroup } from './ConditionBuilder.vue'

export type FlowNodeKind = 'trigger' | 'message' | 'condition' | 'delay' | 'action'

export type FlowTriggerType = 'reel_comment' | 'story_reply' | 'dm_keyword' | 'story_mention'

export type FlowDelayUnit = 'seconds' | 'minutes' | 'hours' | 'days'

export type FlowActionType = 'add_tag' | 'follow_check' | 'assign_agent' | 'webhook'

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
