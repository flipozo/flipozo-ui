import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DataTable, formatDate, useToast, type DataTableColumn } from '../src'

describe('Regression Fixes', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('useToast throws a clear error outside AdminUiProvider', () => {
    expect(() =>
      mount({
        setup() {
          useToast()
          return {}
        },
        template: '<div />',
      }),
    ).toThrow(/AdminUiProvider/)
  })

  it('formatDate parses YYYY-MM-DD as local calendar date without off-by-one shift', () => {
    expect(formatDate('2026-12-13', 'en-US')).toContain('13')
    expect(formatDate('2026-12-13', 'en-US')).toContain('Dec')
  })

  it('DataTable debounces server-mode search by 300ms', async () => {
    vi.useFakeTimers()
    const columns: DataTableColumn<{ id: string; name: string }>[] = [
      { id: 'name', header: 'Name', accessorKey: 'name' },
    ]
    const wrapper = mount(DataTable<{ id: string; name: string }>, {
      props: {
        mode: 'server',
        columns,
        rows: [{ id: '1', name: 'Alice' }],
        getRowId: (r) => r.id,
        total: 1,
      },
    })

    const searchBtn = wrapper.find('button[aria-label="Toggle search"]')
    await searchBtn.trigger('click')
    const input = wrapper.find('input[aria-label="Search table"]')

    await input.setValue('a')
    await input.setValue('al')
    await input.setValue('ali')

    expect(wrapper.emitted('query-change')).toBeUndefined()

    vi.advanceTimersByTime(300)
    const emitted = wrapper.emitted('query-change')
    expect(emitted).toHaveLength(1)
    expect((emitted?.[0]?.[0] as { search: string }).search).toBe('ali')
  })
})
