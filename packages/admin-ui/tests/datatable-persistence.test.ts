import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { DataTable, type DataTableColumn } from '../src'
import DataTableToolbar from '../src/components/admin/data-table/DataTableToolbar.vue'
import { Select } from '../src/components/ui/select'

interface RowItem {
  id: string
  name: string
  role: string
  status: string
}

const sampleRows: RowItem[] = Array.from({ length: 60 }, (_, i) => ({
  id: String(i + 1),
  name: `User ${i + 1}`,
  role: i % 2 === 0 ? 'Admin' : 'Editor',
  status: i % 3 === 0 ? 'active' : 'pending',
}))

const columns: DataTableColumn<RowItem>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true, hideable: false },
  { id: 'role', header: 'Role', accessorKey: 'role', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: false },
]

describe('DataTable preference persistence', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('leaves behavior unchanged and does not touch localStorage when storageKey is omitted', async () => {
    const wrapper = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows,
        columns,
        getRowId: (r) => r.id,
        pageSize: 10,
      },
    })

    expect(wrapper.findAll('tbody tr')).toHaveLength(10)
    const select = wrapper.findComponent(Select)
    select.vm.$emit('update:modelValue', '50')
    await nextTick()

    expect(wrapper.findAll('tbody tr')).toHaveLength(50)
    expect(window.localStorage.length).toBe(0)
  })

  it('persists pageSize across unmount/remount with the same storageKey', async () => {
    const onUpdatePageSize = vi.fn()
    const wrapper1 = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows,
        columns,
        getRowId: (r) => r.id,
        pageSize: 10,
        pageSizeOptions: [10, 20, 50, 100],
        storageKey: 'users-table',
      },
    })

    expect(wrapper1.findAll('tbody tr')).toHaveLength(10)
    wrapper1.findComponent(Select).vm.$emit('update:modelValue', '50')
    await nextTick()

    expect(
      JSON.parse(window.localStorage.getItem('flipozo:datatable:users-table') ?? '{}'),
    ).toEqual({ pageSize: 50 })
    wrapper1.unmount()

    const wrapper2 = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows,
        columns,
        getRowId: (r) => r.id,
        pageSize: 10,
        pageSizeOptions: [10, 20, 50, 100],
        storageKey: 'users-table',
        'onUpdate:pageSize': onUpdatePageSize,
      },
    })
    await nextTick()

    expect(wrapper2.findAll('tbody tr')).toHaveLength(50)
    expect(onUpdatePageSize).toHaveBeenCalledWith(50)
  })

  it('keeps independent pageSize preferences for different storageKey values', async () => {
    const tableA = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows,
        columns,
        getRowId: (r) => r.id,
        storageKey: 'table-a',
      },
    })
    const tableB = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows,
        columns,
        getRowId: (r) => r.id,
        storageKey: 'table-b',
      },
    })

    tableA.findComponent(Select).vm.$emit('update:modelValue', '20')
    tableB.findComponent(Select).vm.$emit('update:modelValue', '50')
    await nextTick()

    expect(tableA.findAll('tbody tr')).toHaveLength(20)
    expect(tableB.findAll('tbody tr')).toHaveLength(50)
    expect(JSON.parse(window.localStorage.getItem('flipozo:datatable:table-a') ?? '{}')).toEqual({
      pageSize: 20,
    })
    expect(JSON.parse(window.localStorage.getItem('flipozo:datatable:table-b') ?? '{}')).toEqual({
      pageSize: 50,
    })
  })

  it('falls back safely on corrupted JSON or disallowed pageSize', async () => {
    window.localStorage.setItem('flipozo:datatable:corrupt', '{not valid json')
    const corruptWrapper = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows,
        columns,
        getRowId: (r) => r.id,
        pageSize: 10,
        storageKey: 'corrupt',
      },
    })
    await nextTick()
    expect(corruptWrapper.findAll('tbody tr')).toHaveLength(10)

    window.localStorage.setItem('flipozo:datatable:disallowed', JSON.stringify({ pageSize: 999 }))
    const disallowedWrapper = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows,
        columns,
        getRowId: (r) => r.id,
        pageSize: 10,
        pageSizeOptions: [10, 20, 50],
        storageKey: 'disallowed',
      },
    })
    await nextTick()
    expect(disallowedWrapper.findAll('tbody tr')).toHaveLength(10)
    expect(disallowedWrapper.emitted('update:pageSize')).toBeUndefined()
  })

  it('persists hiddenColumns when persistColumns is enabled and ignores stale/non-hideable IDs', async () => {
    window.localStorage.setItem(
      'flipozo:datatable:cols-test',
      JSON.stringify({ hiddenColumns: ['name', 'removed-col', 'status'] }),
    )

    const wrapper = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows.slice(0, 5),
        columns,
        getRowId: (r) => r.id,
        storageKey: 'cols-test',
        persistColumns: true,
      },
    })
    await nextTick()

    const headers = () => wrapper.findAll('thead th').map((th) => th.text())
    // 'name' has hideable: false, 'removed-col' does not exist, so only 'status' is hidden
    expect(headers()).toEqual(['Name', 'Role'])

    // Toggle 'role' off as well
    wrapper.findComponent(DataTableToolbar).vm.$emit('toggleColumn', 'role')
    await nextTick()

    expect(headers()).toEqual(['Name'])
    const saved = JSON.parse(window.localStorage.getItem('flipozo:datatable:cols-test') ?? '{}')
    expect(saved.hiddenColumns.sort()).toEqual(['role', 'status'])
  })

  it('emits query-change with restored pageSize and page 1 in server mode', async () => {
    window.localStorage.setItem('flipozo:datatable:server-table', JSON.stringify({ pageSize: 50 }))
    const onQuery = vi.fn()
    const onUpdatePageSize = vi.fn()

    const wrapper = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows.slice(0, 10),
        columns,
        getRowId: (r) => r.id,
        mode: 'server',
        total: 200,
        page: 3,
        pageSize: 10,
        pageSizeOptions: [10, 20, 50],
        storageKey: 'server-table',
        onQueryChange: onQuery,
        'onUpdate:pageSize': onUpdatePageSize,
      },
    })
    await nextTick()

    expect(onUpdatePageSize).toHaveBeenCalledWith(50)
    expect(wrapper.emitted('update:page')).toEqual([[1]])
    expect(onQuery).toHaveBeenCalledTimes(1)
    expect(onQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 1,
        pageSize: 50,
      }),
    )
  })

  it('persists and restores sort only when persistSort is enabled and column is sortable', async () => {
    window.localStorage.setItem(
      'flipozo:datatable:sort-test',
      JSON.stringify({ sortBy: 'role', sortDir: 'desc' }),
    )

    const wrapper = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows.slice(0, 5),
        columns,
        getRowId: (r) => r.id,
        storageKey: 'sort-test',
        persistSort: true,
      },
    })
    await nextTick()

    const roleTh = wrapper.findAll('thead th').find((th) => th.text() === 'Role')
    expect(roleTh?.attributes('aria-sort')).toBe('descending')

    // Clearing sort removes sortBy / sortDir from storage
    wrapper.findComponent(DataTableToolbar).vm.$emit('clearSort')
    await nextTick()

    const saved = JSON.parse(window.localStorage.getItem('flipozo:datatable:sort-test') ?? '{}')
    expect(saved.sortBy).toBeUndefined()
    expect(saved.sortDir).toBeUndefined()
  })

  it('clears selection across keys and resets preferences when persistence is removed', async () => {
    window.localStorage.setItem(
      'flipozo:datatable:account-a',
      JSON.stringify({ pageSize: 20, sortBy: 'role', sortDir: 'asc', hiddenColumns: ['status'] }),
    )
    const wrapper = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows.slice(0, 5),
        columns,
        getRowId: (r) => r.id,
        page: 2,
        mode: 'server',
        total: 120,
        selectable: true,
        persistSort: true,
        storageKey: 'account-a',
      },
    })
    await nextTick()
    expect(wrapper.emitted('query-change')).toHaveLength(1)
    expect(wrapper.text()).not.toContain('Status')
    await wrapper.get('[aria-label="Select row 1"]').trigger('click')
    expect(wrapper.find('tr[data-selected]').exists()).toBe(true)
    await wrapper.setProps({ storageKey: undefined })
    expect(wrapper.find('tr[data-selected]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Status')
    expect(wrapper.emitted('query-change')).toHaveLength(2)
    expect(wrapper.emitted('query-change')?.[1]?.[0]).toMatchObject({
      page: 1,
      pageSize: 10,
      sortBy: undefined,
      sortDir: undefined,
    })
    wrapper.unmount()
  })

  it('re-hydrates cleanly when storageKey changes dynamically', async () => {
    window.localStorage.setItem('flipozo:datatable:key-1', JSON.stringify({ pageSize: 20 }))
    window.localStorage.setItem('flipozo:datatable:key-2', JSON.stringify({ pageSize: 50 }))

    const wrapper = mount(DataTable<RowItem>, {
      props: {
        rows: sampleRows,
        columns,
        getRowId: (r) => r.id,
        pageSize: 10,
        storageKey: 'key-1',
      },
    })
    await nextTick()
    expect(wrapper.findAll('tbody tr')).toHaveLength(20)

    await wrapper.setProps({ storageKey: 'key-2' })
    await nextTick()
    expect(wrapper.findAll('tbody tr')).toHaveLength(50)

    await wrapper.setProps({ storageKey: 'key-empty' })
    await nextTick()
    expect(wrapper.findAll('tbody tr')).toHaveLength(10)
  })
})
