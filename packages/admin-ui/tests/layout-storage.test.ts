import { mount, flushPromises } from '@vue/test-utils'
import { h } from 'vue'
import { describe, it, expect, vi } from 'vitest'
import {
  ADMIN_UI_CONTEXT_KEY,
  HEADER_BUILDER_CONFIG as header,
  FOOTER_BUILDER_CONFIG as footer,
  LAYOUT_SCHEMA_VERSION,
  parseBuilderLayout,
  useLayoutBuilder,
  LayoutBuilderView,
  type BuilderStorage,
  type BuilderLayout,
} from '../src'

function setup(storage?: BuilderStorage) {
  const toast = { success: vi.fn(), info: vi.fn(), error: vi.fn() }
  let builder!: ReturnType<typeof useLayoutBuilder>
  const view = mount(
    {
      setup() {
        builder = useLayoutBuilder({ ...header, storageKey: 'test-headers', storage })
        return () => h('div')
      },
    },
    { global: { provide: { [ADMIN_UI_CONTEXT_KEY]: { toast } } } },
  )
  return { builder, toast, view }
}

describe('Layout storage', () => {
  it('migrates both original presets without mutating their rows or dropping settings', () => {
    for (const config of [header, footer]) {
      const legacy = config.createDefaultLayout()
      const parsed = parseBuilderLayout(JSON.parse(JSON.stringify(legacy)), config)
      expect(parsed).toEqual({ ...legacy, kind: config.kind, schemaVersion: LAYOUT_SCHEMA_VERSION })
      expect(parsed.devices.desktop).not.toBe(legacy.devices.desktop)
      expect(() => parseBuilderLayout(parsed, config === header ? footer : header)).toThrow()
    }
  })

  it('rejects bad devices, columns, IDs, settings, catalog entries and versions on both read paths', () => {
    const original = header.createDefaultLayout()
    const row = original.devices.desktop[0]!
    const element = Object.values(row.columns).flat()[0]!
    const withRows = (...rows: unknown[]) => ({
      ...original,
      devices: { ...original.devices, desktop: rows },
    })
    for (const invalid of [
      { ...original, devices: { desktop: true, mobile: 'bad' } },
      { ...original, schemaVersion: 999 },
      { ...original, id: '' },
      { ...original, settings: { bad: {} } },
      withRows(),
      withRows(row, row),
      withRows({ ...row, columns: {} }),
      withRows({ ...row, columnKeys: ['a', 'a'] }),
      ...[
        [element, element],
        [{ ...element, id: '' }],
        [{ ...element, type: 'missing' }],
        [{ ...element, settings: null }],
      ].map((items) => withRows({ ...row, columnKeys: ['one'], columns: { one: items } })),
    ]) {
      const save = vi.fn()
      const loaded = setup({ load: () => [original, invalid], save })
      expect(loaded.builder.loadError.value).toBeTruthy()
      expect(loaded.builder.layouts.value).toHaveLength(0)
      expect(loaded.builder.addNewLayout()).toBe(false)
      loaded.view.unmount()
      const { builder, view } = setup({ load: () => [original], save })
      expect(builder.importJson(JSON.stringify(invalid))).toBe(false)
      expect(builder.layouts.value).toHaveLength(1)
      expect(builder.activeLayout.value?.id).toBe(original.id)
      expect(save).not.toHaveBeenCalled()
      view.unmount()
    }
  })

  it('allows retry after a failed or duplicate load and prevents editing until ready', async () => {
    const item = header.createDefaultLayout()
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce([item, item])
      .mockResolvedValueOnce([item])
    const save = vi.fn()
    const { builder, view } = setup({ load, save })
    expect(builder.loading.value).toBe(true)
    expect(builder.addNewLayout()).toBe(false)
    await flushPromises()
    expect(builder.loadError.value).toBeTruthy()
    await builder.retryLoad()
    expect(builder.loadError.value).toBeTruthy()
    await builder.retryLoad()
    expect(builder.loadError.value).toBe('')
    expect(builder.activeLayout.value?.id).toBe(item.id)
    expect(save).not.toHaveBeenCalled()
    view.unmount()
  })

  it('confirms only completed saves, serializes writes and keeps edits through failure', async () => {
    let resolve!: () => void
    const save = vi
      .fn<BuilderStorage['save']>()
      .mockRejectedValueOnce(new Error('busy'))
      .mockImplementationOnce(
        () =>
          new Promise<void>((done) => {
            resolve = done
          }),
      )
    const { builder, toast, view } = setup({ load: () => null, save })
    const active = builder.activeLayout.value!
    active.name = 'New name'
    active.updatedAt = '2020-01-01'
    expect(await builder.saveActive()).toBe(false)
    expect(builder.saveError.value).toBeTruthy()
    expect(active.name).toBe('New name')
    expect(active.updatedAt).toBe('2020-01-01')
    const result = builder.saveActive()
    expect(builder.saving.value).toBe(true)
    expect(builder.saveActive()).toBe(false)
    expect(save).toHaveBeenCalledTimes(2)
    expect(toast.success).not.toHaveBeenCalled()
    const [key, snapshot] = save.mock.calls[1]!
    expect(key).toBe('test-headers')
    expect(snapshot[0]).toMatchObject({ kind: 'header', schemaVersion: 1, name: 'New name' })
    expect(snapshot[0]!.devices.desktop).not.toBe(active.devices.desktop)
    resolve()
    expect(await result).toBe(true)
    expect(toast.success).toHaveBeenCalledOnce()
    expect(builder.saveError.value).toBe('')
    expect(builder.saving.value).toBe(false)
    view.unmount()
  })

  it('commits list changes and closes an import only after the write succeeds', async () => {
    const first = header.createDefaultLayout()
    const second = header.createDefaultLayout('Two', false)
    const save = vi.fn().mockRejectedValue(new Error('offline'))
    const { builder, toast, view } = setup({ load: () => [first, second], save })
    builder.importModalOpen.value = true
    expect(await builder.importJson(JSON.stringify(first))).toBe(false)
    expect(builder.importModalOpen.value).toBe(true)
    expect(await builder.addNewLayout()).toBe(false)
    expect(await builder.duplicateLayout(first)).toBe(false)
    expect(await builder.setAsDefault(second.id)).toBe(false)
    expect(await builder.deleteLayout(first.id)).toBe(false)
    expect(builder.layouts.value.map((l) => l.id)).toEqual([first.id, second.id])
    expect(builder.layouts.value.map((l) => l.isDefault)).toEqual([true, false])
    expect(toast.success).not.toHaveBeenCalled()
    expect(toast.info).not.toHaveBeenCalled()
    save.mockResolvedValue(undefined)
    expect(await builder.importJson(JSON.stringify(first))).toBe(true)
    expect(builder.importModalOpen.value).toBe(false)
    expect(builder.layouts.value[2]!.id).not.toBe(first.id)
    expect(await builder.deleteLayout(first.id)).toBe(true)
    expect(builder.activeLayout.value?.id).toBe(second.id)
    expect(builder.activeLayout.value?.isDefault).toBe(true)
    view.unmount()
  })

  it('does not show stale success after unmount', async () => {
    const { builder, view, toast } = setup({ load: () => null, save: async () => {} })
    const result = builder.saveActive()
    view.unmount()
    expect(await result).toBe(false)
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('keeps corrupt browser data intact and retries after recovery', () => {
    const key = 'test-headers'
    window.localStorage.setItem(key, 'not json')
    try {
      const { builder, view } = setup()
      expect(builder.loadError.value).toBeTruthy()
      expect(builder.addNewLayout()).toBe(false)
      expect(window.localStorage.getItem(key)).toBe('not json')
      window.localStorage.removeItem(key)
      builder.retryLoad()
      expect(builder.saveActive()).toBe(true)
      const data = JSON.parse(window.localStorage.getItem(key)!) as BuilderLayout[]
      expect(data[0]?.schemaVersion).toBe(1)
      view.unmount()
    } finally {
      window.localStorage.removeItem(key)
    }
  })

  it('shows storage read and write failures and lets the user retry', async () => {
    const storage = {
      load: vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(null),
      save: vi.fn().mockImplementationOnce(() => {
        throw new Error('quota')
      }),
    }
    const view = mount(LayoutBuilderView, {
      global: {
        provide: {
          [ADMIN_UI_CONTEXT_KEY]: { toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() } },
        },
      },
      props: { config: { ...header, storage } },
    })
    await flushPromises()
    await view.get('[role=alert] button').trigger('click')
    await flushPromises()
    const add = () => view.findAll('button').find((btn) => btn.text().includes('Add'))!
    await add().trigger('click')
    expect(view.get('[role=alert]').text()).toContain('save')
    await add().trigger('click')
    expect(view.find('[role=alert]').exists()).toBe(false)
    expect(view.find('[aria-label="Layout name"]').exists()).toBe(true)
    view.unmount()
  })
})
