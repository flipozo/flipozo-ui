import { describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { h, ref, nextTick } from 'vue'
import {
  AdminUiProvider,
  Input,
  DataTable,
  WizardStepper,
  InstallerShell,
  MediaLibraryView,
  MediaGrid,
  MediaInspectorSheet,
  MediaUploadDialog,
  ConfirmDialog,
  useMediaLibrary,
  type MediaAsset,
  type MediaLibraryServer,
  type DataTableColumn,
} from '../src'
import { useSidebarNavigation } from '../src/components/navigation/useSidebarNavigation'

const rows = Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), name: 'Item ' + (i + 1) }))
type Row = (typeof rows)[number]
const columns: DataTableColumn<Row>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id', sortable: true },
  { id: 'name', header: 'Name', accessorKey: 'name' },
]
const tableProps = { rows, columns, getRowId: (row: Row) => row.id }

describe('dashboard state changes', () => {
  it('bounds initial and externally supplied client pages without clamping server pages', async () => {
    const wrapper = mount(DataTable<Row>, { props: { ...tableProps, page: 8 } })
    expect(wrapper.get('tbody').text()).toContain('Item 11')
    expect(wrapper.emitted('update:page')).toEqual([[2]])
    await wrapper.setProps({ page: -1 })
    expect(wrapper.get('tbody').text()).toContain('Item 1')
    await wrapper.setProps({ page: 5, rows: [] })
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([1])
    wrapper.unmount()
    const server = mount(DataTable<Row>, {
      props: { ...tableProps, mode: 'server', page: 9, total: 100 },
    })
    expect(server.emitted('update:page')).toBeUndefined()
    server.unmount()
  })

  it('restores asynchronously loaded columns once and drops unavailable sort and visibility', async () => {
    const key = 'flipozo:datatable:delayed'
    localStorage.setItem(
      key,
      JSON.stringify({ hiddenColumns: ['name'], sortBy: 'id', sortDir: 'desc' }),
    )
    const wrapper = mount(DataTable<Row>, {
      props: {
        ...tableProps,
        mode: 'server',
        columns: [],
        storageKey: 'delayed',
        persistSort: true,
      },
    })
    await wrapper.setProps({ columns })
    expect(wrapper.findAll('th')).toHaveLength(1)
    expect(wrapper.get('th').attributes('aria-sort')).toBe('descending')
    await wrapper.setProps({
      columns: columns.map((c) => ({ ...c, sortable: false, hideable: false })),
    })
    expect(wrapper.findAll('th')).toHaveLength(2)
    expect(wrapper.emitted('query-change')).toHaveLength(2)
    wrapper.unmount()
    localStorage.removeItem(key)
  })

  it('retains selected IDs through a refresh, clears them on parent pagination and removal', async () => {
    const wrapper = mount(DataTable<Row>, {
      props: { ...tableProps, mode: 'server', page: 1, total: 50, selectable: true },
    })
    const select = () => wrapper.get('[aria-label="Select row 1"]').trigger('click')
    await select()
    await wrapper.setProps({ rows: rows.map((r) => ({ ...r })) })
    expect(wrapper.findAll('tbody tr[data-selected="true"]')).toHaveLength(1)
    await wrapper.setProps({ page: 2 })
    expect(wrapper.findAll('tbody tr[data-selected="true"]')).toHaveLength(0)
    await select()
    await wrapper.setProps({ rows: rows.slice(1) })
    await wrapper.setProps({ rows })
    expect(wrapper.findAll('tbody tr[data-selected="true"]')).toHaveLength(0)
    wrapper.unmount()
  })

  it('handles zero steps and a shrinking list without installing or allowing busy navigation', async () => {
    const steps = [
      { id: 'a', title: 'Start', description: 'Review' },
      { id: 'b', title: 'Finish', description: 'Apply' },
    ]
    const wrapper = mount(InstallerShell, {
      props: { steps, currentStep: 2, progress: 75, busy: true },
      slots: { default: 'Step body' },
    })
    expect(wrapper.getComponent(WizardStepper).get('button').attributes('disabled')).toBeDefined()
    await wrapper.setProps({ steps: [steps[0]!] })
    expect(wrapper.emitted('update:currentStep')).toEqual([[1]])
    await wrapper.setProps({ steps: [] })
    expect(wrapper.text()).toContain('No setup steps')
    expect(wrapper.text()).not.toContain('Step body')
    expect(wrapper.emitted('update:currentStep')).toHaveLength(1)
    wrapper.unmount()
  })

  it('syncs nested menu groups after navigation and permission changes', async () => {
    const path = ref('/catalog/item')
    const visible = ref(true)
    const nav = useSidebarNavigation(
      () => [
        {
          id: 'a',
          label: 'A',
          children: [
            {
              id: 'b',
              label: 'B',
              children: [{ id: 'c', label: 'C', href: '/catalog/item', visible: visible.value }],
            },
          ],
        },
      ],
      () => path.value,
    )
    expect(nav.openGroups.value).toEqual(['a', 'b'])
    path.value = '/'
    await nextTick()
    expect(nav.openGroups.value).toEqual([])
    path.value = '/catalog/item'
    await nextTick()
    expect(nav.openGroups.value).toEqual(['a', 'b'])
    visible.value = false
    await nextTick()
    expect(nav.sections.value).toEqual([])
    expect(nav.openGroups.value).toEqual([])
  })
})

const asset: MediaAsset = {
  id: '1',
  name: 'File.pdf',
  title: 'File',
  kind: 'document',
  folder: 'all',
  url: '',
  size: 5,
  mime: 'application/pdf',
  alt: '',
  caption: '',
  uploadedAt: '2026-01-01',
}
function media(server?: MediaLibraryServer) {
  const assets = ref([asset])
  const wrapper = mount(AdminUiProvider, {
    props: { config: { appName: 'Test', storageKey: 'media-actions', navigation: [] } },
    slots: {
      default: () =>
        h(MediaLibraryView, {
          modelValue: assets.value,
          server,
          'onUpdate:modelValue': (next: MediaAsset[]) => {
            assets.value = next
          },
        }),
    },
  })
  return { wrapper, assets, view: wrapper.getComponent(MediaLibraryView) }
}
describe('media operations', () => {
  it('keeps the real all folder distinct and follows stable IDs across renames', async () => {
    const records = ref([{ id: 'all', name: 'All' }])
    const browser = useMediaLibrary(
      () => [asset, { ...asset, id: '2', folder: 'other' }],
      () => [],
      () => records.value,
    )
    expect(browser.filteredAssets.value).toHaveLength(2)
    browser.folderSelection.value = 'all'
    records.value = [{ id: 'all', name: 'Contracts' }]
    await nextTick()
    browser.searchQuery.value = 'contracts'
    expect(browser.filteredAssets.value).toEqual([asset])
    browser.clearFilters()
    expect(browser.filteredAssets.value).toHaveLength(2)
  })
  it('preserves a dirty title while refreshing untouched metadata and switching assets', async () => {
    const wrapper = mount(MediaInspectorSheet, { props: { asset, open: true } })
    await nextTick()
    const title = () => wrapper.getComponent(Input)
    title().vm.$emit('update:modelValue', 'Draft')
    await wrapper.setProps({ asset: { ...asset, title: 'Remote', caption: 'New' } })
    expect(title().props('modelValue')).toBe('Draft')
    await wrapper.setProps({ asset: { ...asset, id: '2', title: 'Other' } })
    expect(title().props('modelValue')).toBe('Other')
    wrapper.unmount()
  })
  it('keeps the model unchanged when no upload handler exists', async () => {
    const { wrapper, view } = media()
    const dialog = view.getComponent(MediaUploadDialog)
    dialog.vm.$emit('upload', { files: [new File(['x'], 'test.pdf')], folder: 'all' })
    await nextTick()
    expect(dialog.props('error')).toContain('not configured')
    expect(view.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })
  it('waits for confirmed deletes, prevents duplicate requests and supports retries', async () => {
    let reject!: (reason: Error) => void
    const request = new Promise<void>((_, fail) => {
      reject = fail
    })
    const remove = vi.fn().mockReturnValueOnce(request).mockResolvedValueOnce(undefined)
    const { wrapper, assets, view } = media({
      delete: remove,
      save: vi.fn(),
      createFolder: vi.fn(),
    })
    view.getComponent(MediaGrid).vm.$emit('select', asset)
    await nextTick()
    view.getComponent(MediaInspectorSheet).vm.$emit('delete', '1')
    await nextTick()
    const dialog = view.getComponent(ConfirmDialog)
    dialog.vm.$emit('confirm')
    dialog.vm.$emit('confirm')
    expect(remove).toHaveBeenCalledTimes(1)
    expect(assets.value).toHaveLength(1)
    reject(new Error('Offline'))
    await flushPromises()
    expect(assets.value).toHaveLength(1)
    expect(dialog.props('open')).toBe(true)
    dialog.vm.$emit('confirm')
    await flushPromises()
    expect(assets.value).toHaveLength(0)
    wrapper.unmount()
  })
  it('keeps the folder name for retry and selects the ID returned by the server', async () => {
    const folder = { id: '73', name: 'Legal' }
    const createFolder = vi
      .fn()
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValueOnce(folder)
    const { wrapper, view } = media({ delete: vi.fn(), save: vi.fn(), createFolder })
    await view
      .findAll('button')
      .find((b) => b.text() === 'New Folder')!
      .trigger('click')
    await flushPromises()
    const field = document.querySelector<HTMLInputElement>('input[placeholder="e.g. Campaigns"]')!
    field.value = 'Legal'
    field.dispatchEvent(new Event('input', { bubbles: true }))
    const submit = () =>
      field.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    submit()
    await flushPromises()
    expect(field.value).toBe('Legal')
    expect(field.form!.textContent).toContain('Could not create')
    expect(view.emitted('update:folderRecords')).toBeUndefined()
    submit()
    await flushPromises()
    expect(createFolder).toHaveBeenCalledWith('Legal')
    expect(view.emitted('update:folderRecords')).toEqual([[[folder]]])
    expect(view.getComponent(MediaUploadDialog).props('defaultFolder')).toBe('73')
    wrapper.unmount()
  })
  it('accepts canonical metadata only on a successful response', async () => {
    const save = vi
      .fn()
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValueOnce({ ...asset, title: 'Canonical' })
    const { wrapper, assets, view } = media({ delete: vi.fn(), save, createFolder: vi.fn() })
    view.getComponent(MediaGrid).vm.$emit('select', asset)
    await nextTick()
    const sheet = view.getComponent(MediaInspectorSheet)
    sheet.vm.$emit('update', { title: 'Draft' })
    await flushPromises()
    expect(sheet.props('open')).toBe(true)
    expect(sheet.props('error')).toContain('Could not save')
    expect(assets.value[0]?.title).toBe('File')
    sheet.vm.$emit('update', { title: 'Draft' })
    await flushPromises()
    expect(assets.value[0]?.title).toBe('Canonical')
    wrapper.unmount()
  })
})
