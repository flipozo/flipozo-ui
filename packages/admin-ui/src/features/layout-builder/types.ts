import type { Component } from 'vue'

export type DeviceKey = 'desktop' | 'mobile'
export type BuilderMode = 'list' | 'backend' | 'frontend'

export interface ElementDefinition {
  type: string
  title: string
  description: string
  icon: Component
  defaultSettings: Record<string, string | number | boolean>
}

export interface BuilderElement {
  id: string
  type: string
  settings: Record<string, string | number | boolean>
}

export interface BuilderRow {
  id: string
  name: string
  visibleDesktop: boolean
  visibleMobile: boolean
  height?: number
  background: string
  textColor: string
  borderTop?: boolean
  borderBottom?: boolean
  columnKeys: string[]
  columns: Record<string, BuilderElement[]>
}

export interface BuilderLayout {
  schemaVersion?: 1
  kind?: 'header' | 'footer'
  id: string
  name: string
  isDefault: boolean
  updatedAt: string
  settings: Record<string, boolean | string | number>
  devices: Record<DeviceKey, BuilderRow[]>
}

export interface BuilderStorage {
  /** Return a decoded collection or null, directly or via a promise. The builder validates the result. */
  load(key: string): unknown
  /** Throw or reject when the write fails. */
  save(key: string, layouts: BuilderLayout[]): void | Promise<void>
}

export interface BuilderConfig {
  storage?: BuilderStorage
  kind: 'header' | 'footer'
  title: string
  singularLabel: string
  storageKey: string
  messageType: string
  catalog: ElementDefinition[]
  settingLabels: Record<string, string>
  createDefaultLayout: (name?: string, isDefault?: boolean) => BuilderLayout
}

export function builderUid(prefix = 'el'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

export function createElementFromCatalog(
  catalog: ElementDefinition[],
  type: string,
  overrides?: Record<string, string | number | boolean>,
): BuilderElement {
  const def = catalog.find((e) => e.type === type)
  return {
    id: builderUid('el'),
    type,
    settings: { ...(def?.defaultSettings ?? {}), ...(overrides ?? {}) },
  }
}
