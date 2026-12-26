import type { BuilderConfig, BuilderLayout, BuilderRow, BuilderElement } from './types'

/** Unversioned layouts are the original header/footer format. */
export const LAYOUT_SCHEMA_VERSION = 1

function valid(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function uniqueId(value: unknown, seen: Set<string>, kind: string): asserts value is string {
  valid(
    typeof value === 'string' && value.trim() && !seen.has(value),
    'Missing or duplicate ' + kind + ' ID.',
  )
  seen.add(value)
}

function settings(value: unknown): Record<string, string | number | boolean> {
  valid(record(value), 'Invalid settings.')
  const result: Record<string, string | number | boolean> = Object.create(null)
  for (const [key, setting] of Object.entries(value)) {
    valid(
      typeof setting === 'string' ||
        typeof setting === 'boolean' ||
        (typeof setting === 'number' && Number.isFinite(setting)),
      'Invalid setting ' + key + '.',
    )
    result[key] = setting
  }
  return result
}

function rows(value: unknown, types: Set<string>): BuilderRow[] {
  valid(Array.isArray(value) && value.length > 0, 'Each device must contain at least one row.')
  const rowIds = new Set<string>()
  const elementIds = new Set<string>()
  return value.map((row: unknown) => {
    valid(record(row), 'Invalid row.')
    uniqueId(row.id, rowIds, 'row')
    valid(
      typeof row.name === 'string' &&
        typeof row.visibleDesktop === 'boolean' &&
        typeof row.visibleMobile === 'boolean' &&
        typeof row.background === 'string' &&
        typeof row.textColor === 'string',
      'Invalid row properties.',
    )
    valid(
      row.height === undefined ||
        (typeof row.height === 'number' && Number.isFinite(row.height) && row.height >= 0),
      'Invalid row height.',
    )
    valid(
      (row.borderTop === undefined || typeof row.borderTop === 'boolean') &&
        (row.borderBottom === undefined || typeof row.borderBottom === 'boolean'),
      'Invalid row border.',
    )
    const keys = row.columnKeys
    valid(
      Array.isArray(keys) &&
        keys.length > 0 &&
        new Set(keys).size === keys.length &&
        record(row.columns) &&
        keys.length === Object.keys(row.columns).length,
      'Invalid columns.',
    )
    const columns: BuilderRow['columns'] = Object.create(null)
    for (const key of keys) {
      valid(
        typeof key === 'string' && key.trim() && Object.hasOwn(row.columns, key),
        'Missing column.',
      )
      const items = row.columns[key]
      valid(Array.isArray(items), 'Each column must contain a list of elements.')
      columns[key] = items.map((item: unknown): BuilderElement => {
        valid(record(item), 'Invalid element.')
        uniqueId(item.id, elementIds, 'element')
        valid(typeof item.type === 'string' && types.has(item.type), 'Unknown element type.')
        return { id: item.id, type: item.type, settings: settings(item.settings) }
      })
    }
    return {
      id: row.id,
      name: row.name,
      visibleDesktop: row.visibleDesktop,
      visibleMobile: row.visibleMobile,
      height: row.height,
      background: row.background,
      textColor: row.textColor,
      borderTop: row.borderTop,
      borderBottom: row.borderBottom,
      columnKeys: [...keys],
      columns,
    }
  })
}

export function parseBuilderLayout(value: unknown, config: BuilderConfig): BuilderLayout {
  valid(record(value), 'Expected a layout object.')
  valid(
    value.schemaVersion === undefined || value.schemaVersion === LAYOUT_SCHEMA_VERSION,
    'Unsupported layout version.',
  )
  valid(
    (value.schemaVersion === undefined && value.kind === undefined) || value.kind === config.kind,
    'Wrong layout kind.',
  )
  valid(
    typeof value.id === 'string' &&
      value.id.trim() &&
      typeof value.name === 'string' &&
      value.name.trim(),
    'A layout ID and name are required.',
  )
  valid(
    typeof value.isDefault === 'boolean' &&
      typeof value.updatedAt === 'string' &&
      record(value.devices),
    'Invalid layout properties.',
  )
  const types = new Set(config.catalog.map((item) => item.type))
  return {
    schemaVersion: LAYOUT_SCHEMA_VERSION,
    kind: config.kind,
    id: value.id,
    name: value.name,
    isDefault: value.isDefault,
    updatedAt: value.updatedAt,
    settings: settings(value.settings),
    devices: {
      desktop: rows(value.devices.desktop, types),
      mobile: rows(value.devices.mobile, types),
    },
  }
}

export function parseBuilderLayouts(data: unknown, config: BuilderConfig): BuilderLayout[] {
  valid(Array.isArray(data) && data.length > 0, 'Expected a list of layouts.')
  const ids = new Set<string>()
  return data.map((item) => {
    const layout = parseBuilderLayout(item, config)
    uniqueId(layout.id, ids, 'layout')
    return layout
  })
}
