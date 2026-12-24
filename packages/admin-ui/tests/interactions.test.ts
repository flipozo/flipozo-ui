import { h, nextTick, ref } from 'vue'
import { mount, enableAutoUnmount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TimeFieldRoot } from 'reka-ui'
import {
  Button,
  FileUpload,
  ConfirmDialog,
  CouponFormView,
  DataTable,
  DataTableToolbar,
  FormField,
  ColorField,
  TimeField,
  RecentActivities,
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  Sheet,
  SheetContent,
  SheetTitle,
} from '../src'
import { visibleNavigation, matchesPath, navigationHref } from '../src/lib/navigation'
import { parseIsoDate, parseIsoRange, serializeRange } from '../src/lib/dates'
import { escapeHtml } from '../src/lib/escapeHtml'

enableAutoUnmount(afterEach)

describe('interaction regressions', () => {
  it('prevents disabled link activation and restores the original link when enabled', async () => {
    const onClick = vi.fn()
    const link = mount(Button, {
      props: { as: 'a', disabled: true },
      attrs: { href: '/orders', onClick },
    })
    expect(link.attributes('href')).toBeUndefined()
    expect(link.attributes('tabindex')).toBe('-1')
    const click = new MouseEvent('click', { cancelable: true, bubbles: true })
    link.element.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
    await link.setProps({ disabled: false })
    expect(link.attributes('href')).toBe('/orders')
    await link.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('sends only one valid dropped file in both events and blocks disabled removal', async () => {
    const wrapper = mount(FileUpload, { props: { accept: '.txt' } })
    const files = ['bad.png', 'one.txt', 'two.txt'].map((name) => new File(['a'], name))
    await wrapper.get('label').trigger('drop', { dataTransfer: { files } })
    expect(wrapper.emitted('files')).toEqual([[[files[1]]]])
    const modelValue = wrapper.emitted<[{ id: string; file: File }[]]>('update:modelValue')![0]![0]
    expect(modelValue.map((item) => item.file.name)).toEqual(['one.txt'])
    await wrapper.setProps({ modelValue, disabled: true })
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
    wrapper.get('button').element.dispatchEvent(new MouseEvent('click'))
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('keeps the description and color label attached to rendered elements', async () => {
    const wrapper = mount(FormField, {
      props: { label: 'Color', help: 'Help', error: 'Invalid', forId: 'shade' },
      slots: {
        default: ({ id, describedBy }) => h(ColorField, { id, 'data-description': describedBy }),
      },
    })
    expect(wrapper.get('label').attributes('for')).toBe(wrapper.get('input').attributes('id'))
    expect(wrapper.get('[data-description]').attributes('data-description')).toBe('shade-error')
    expect(wrapper.get('#shade-error').text()).toBe('Invalid')
    await wrapper.setProps({ error: '' })
    expect(wrapper.get('[data-description]').attributes('data-description')).toBe('shade-help')
    expect(wrapper.get('#shade-help').text()).toBe('Help')
  })

  it('retains milliseconds when a time changes', () => {
    const wrapper = mount(TimeField, { props: { modelValue: '08:09:00.012' } })
    const field = wrapper.getComponent(TimeFieldRoot)
    field.vm.$emit('update:modelValue', field.props('modelValue'))
    expect(wrapper.emitted('update:modelValue')).toEqual([['08:09:00.012']])
  })

  it('matches custom activity periods', () => {
    const wrapper = mount(RecentActivities, {
      props: {
        modelValue: 'quarter',
        filters: [{ id: 'quarter', label: 'Quarter' }],
        items: [
          { id: '1', title: 'Custom event', period: 'quarter', timestamp: 'March' },
          { id: '2', title: 'Other event', period: 'today', timestamp: 'May' },
        ],
      },
    })
    expect(wrapper.text()).toContain('Custom event')
    expect(wrapper.text()).not.toContain('Other event')
  })

  it('loads coupon dates at local minute precision and respects an explicit end-date toggle', async () => {
    const form = mount(CouponFormView, {
      props: {
        initialValue: {
          startDate: '2026-12-01',
          endDate: '2026-12-31 17:30:00',
        },
      },
    })
    const dates = () =>
      form
        .findAll<HTMLInputElement>('input[type="datetime-local"]')
        .map((field) => field.element.value)
    expect(dates()).toEqual(['2026-12-01T00:00', '2026-12-31T17:30'])

    await form.setProps({
      initialValue: {
        startDate: new Date(2026, 11, 2, 8, 5).toISOString(),
        endDate: '2026-12-31T17:30',
        hasEndDate: false,
      },
    })
    expect(dates()).toEqual(['2026-12-02T08:05'])
  })

  it('issues a single server query for a search followed immediately by sorting', async () => {
    vi.useFakeTimers()
    try {
      const table = mount(DataTable<{ id: string }>, {
        props: {
          mode: 'server',
          columns: [{ id: 'id', header: 'ID', accessorKey: 'id', sortable: true }],
          rows: [{ id: '1' }],
          getRowId: (r) => r.id,
          total: 1,
        },
      })
      const toolbar = table.getComponent(DataTableToolbar)
      expect(toolbar.find('[aria-label="Advanced Filter"]').exists()).toBe(false)
      toolbar.vm.$emit('toggleColumn', 'id')
      await nextTick()
      expect(table.get('tbody td').text()).toBe('1')
      await toolbar.get('[aria-label="Search table"]').setValue('abc')
      toolbar.vm.$emit('setSort', 'id', 'asc')
      await nextTick()
      vi.advanceTimersByTime(500)
      expect(table.emitted('query-change')).toEqual([
        [expect.objectContaining({ search: 'abc', sortBy: 'id', sortDir: 'asc' })],
      ])
      toolbar.vm.$emit('clearSort')
      expect(table.emitted('query-change')?.[1]).toEqual([
        expect.objectContaining({ search: 'abc', sortBy: undefined, sortDir: undefined }),
      ])
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('overlays', () => {
  it('opens a dialog with a trigger and no v-model', async () => {
    const wrapper = mount(Dialog, {
      slots: {
        default: () => [
          h(DialogTrigger, {}, () => h('button', 'Open')),
          h(DialogContent, {}, () => h(DialogTitle, {}, () => 'Details')),
        ],
      },
    })
    await wrapper.get('button').trigger('click')
    await vi.waitFor(() =>
      expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Details'),
    )
  })

  it.each([
    [AlertDialog, AlertDialogContent, AlertDialogTitle, 'alertdialog'],
    [Sheet, SheetContent, SheetTitle, 'dialog'],
  ] as const)(
    'supports defaultOpen on an uncontrolled overlay %#',
    async (root, content, title, role) => {
      mount(root, {
        props: { defaultOpen: true },
        slots: { default: () => h(content, {}, () => h(title, {}, () => 'Initially open')) },
      })
      await vi.waitFor(() =>
        expect(document.querySelector('[role="' + role + '"]')?.textContent).toContain(
          'Initially open',
        ),
      )
    },
  )

  it('keeps the controlled confirmation open while loading', async () => {
    const loading = ref(false)
    const onOpen = vi.fn()
    mount({
      render: () =>
        h(ConfirmDialog, {
          open: true,
          title: 'Continue?',
          loading: loading.value,
          onConfirm: () => {
            loading.value = true
          },
          'onUpdate:open': onOpen,
        }),
    })
    const confirm = await vi.waitFor(() => {
      const button = Array.from(document.querySelectorAll('button')).find(
        (el) => el.textContent?.trim() === 'Confirm',
      )
      expect(button).toBeDefined()
      return button!
    })
    confirm.click()
    await nextTick()
    await nextTick()
    expect(confirm.disabled).toBe(true)
    expect(onOpen).not.toHaveBeenCalled()
  })
})

describe('internal conversions', () => {
  it('escapes chart labels once', () => {
    expect(escapeHtml(`<a href="'">&`)).toBe('&lt;a href=&quot;&#39;&quot;&gt;&amp;')
  })

  it('round-trips partial ranges and rejects malformed values', () => {
    expect(parseIsoDate('2024-02-29')?.toString()).toBe('2024-02-29')
    const start = '2026-12-01'
    expect(serializeRange(parseIsoRange({ start })!)).toEqual({ start, end: undefined })
    expect(parseIsoRange({ start, end: 'bad' })).toBeUndefined()
  })

  it('filters hidden branches, preserves modified clicks and distinguishes ancestors from current links', () => {
    const visible = { id: 'visible', label: 'Visible', href: '/users/new' }
    const hidden = { id: 'hidden', label: 'Hidden', visible: false }
    const tree = visibleNavigation([
      {
        id: 'group',
        label: 'Group',
        children: [visible, hidden, { id: 'nested', label: 'Nested', children: [hidden] }],
      },
    ])
    expect(tree[0]?.children).toEqual([visible])
    expect(matchesPath('/users/new', '/users')).toBe(false)
    expect(matchesPath('/users/new', '/users', true)).toBe(true)
    expect(matchesPath('/users/new?tab=details', visible.href)).toBe(true)
    expect(navigationHref(visible, new MouseEvent('click', { ctrlKey: true }))).toBeUndefined()
  })
})
