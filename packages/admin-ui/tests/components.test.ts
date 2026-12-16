import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import {
  AdminUiProvider,
  AppSidebar,
  Button,
  DataTable,
  FormField,
  Input,
  StatusBadge,
  type AdminUiConfig,
  type DataTableColumn,
} from '../src'

interface UserRow {
  id: string
  name: string
  role: string
  status: string
}

const sampleUsers: UserRow[] = [
  { id: '1', name: 'Alice Johnson', role: 'Admin', status: 'active' },
  { id: '2', name: 'Bob Smith', role: 'Editor', status: 'pending' },
  { id: '3', name: 'Carol White', role: 'Viewer', status: 'inactive' },
]

const columns: DataTableColumn<UserRow>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'role', header: 'Role', accessorKey: 'role', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status' },
]

describe('Core & Admin Components', () => {
  it('Button disables when loading and sets aria-busy', () => {
    const wrapper = mount(Button, {
      props: { loading: true },
      slots: { default: 'Save' },
    })
    const btn = wrapper.find('button')
    expect(btn.attributes('disabled')).toBeDefined()
    expect(btn.attributes('aria-busy')).toBe('true')
  })

  it('Button renders as anchor when as="a"', () => {
    const wrapper = mount(Button, {
      props: { as: 'a', href: '/admin/users' },
      slots: { default: 'Users' },
    })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/admin/users')
  })

  it('FormField wires accessible label, id, and error alert', () => {
    const wrapper = mount(FormField, {
      props: {
        label: 'Email',
        required: true,
        error: 'Email is required',
      },
      slots: {
        default: (slotProps: { id: string; invalid: boolean; describedBy?: string }) =>
          h(Input, {
            id: slotProps.id,
            invalid: slotProps.invalid,
            'aria-describedby': slotProps.describedBy,
          }),
      },
    })
    const label = wrapper.find('label')
    const input = wrapper.find('input')
    const alert = wrapper.find('[role="alert"]')
    expect(label.attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(alert.text()).toBe('Email is required')
  })

  it('StatusBadge maps status strings uniformly', () => {
    const active = mount(StatusBadge, { props: { status: 'active' } })
    expect(active.text()).toBe('Active')
    const inProgress = mount(StatusBadge, { props: { status: 'in_progress' } })
    expect(inProgress.text()).toBe('In Progress')
  })

  it('DataTable filters and sorts in client mode', async () => {
    const wrapper = mount(DataTable<UserRow>, {
      props: {
        rows: sampleUsers,
        columns,
        getRowId: (r) => r.id,
        mode: 'client',
      },
    })

    expect(wrapper.findAll('tbody tr')).toHaveLength(3)

    await wrapper.find('button[aria-label="Toggle search"]').trigger('click')
    const searchInput = wrapper.find('input[aria-label="Search table"]')
    await searchInput.setValue('Alice')
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.text()).toContain('Alice Johnson')
  })

  it('DataTable in server mode does not double-filter and emits query-change', async () => {
    vi.useFakeTimers()
    try {
      const onQuery = vi.fn()
      const wrapper = mount(DataTable<UserRow>, {
        props: {
          rows: sampleUsers,
          columns,
          getRowId: (r) => r.id,
          mode: 'server',
          total: 30,
          page: 2,
          pageSize: 10,
          onQueryChange: onQuery,
        },
      })

      expect(wrapper.findAll('tbody tr')).toHaveLength(3)
      await wrapper.find('button[aria-label="Toggle search"]').trigger('click')
      const searchInput = wrapper.find('input[aria-label="Search table"]')
      await searchInput.setValue('bob')

      expect(onQuery).not.toHaveBeenCalled()
      vi.advanceTimersByTime(300)

      expect(onQuery).toHaveBeenCalled()
      expect(onQuery.mock.calls[0]?.[0]).toMatchObject({
        page: 1,
        pageSize: 10,
        search: 'bob',
      })
      // Server mode still renders supplied rows without client-side filtering
      expect(wrapper.findAll('tbody tr')).toHaveLength(3)
    } finally {
      vi.useRealTimers()
    }
  })

  it('AppSidebar animates collapsible groups with grid rows and opacity without unmounting', async () => {
    const config: AdminUiConfig = {
      appName: 'Test App',
      storageKey: 'sidebar-anim-test',
      navigation: [
        {
          id: 'users',
          label: 'Users',
          children: [
            { id: 'users-list', label: 'All Users', href: '/users' },
            {
              id: 'users-roles',
              label: 'Roles',
              children: [{ id: 'roles-list', label: 'Role List', href: '/users/roles' }],
            },
          ],
        },
        {
          id: 'settings',
          label: 'Settings',
          children: [{ id: 'settings-general', label: 'General', href: '/settings' }],
        },
      ],
    }

    const wrapper = mount(AdminUiProvider, {
      props: { config },
      slots: {
        default: () => h(AppSidebar, { currentPath: '/users' }),
      },
    })

    const buttons = wrapper.findAll('button[aria-expanded]')
    const usersBtn = buttons.find((b) => b.text().includes('Users'))!
    const rolesBtn = buttons.find((b) => b.text().includes('Roles'))!
    const settingsBtn = buttons.find((b) => b.text().includes('Settings'))!
    expect(usersBtn.attributes('aria-expanded')).toBe('true')
    expect(rolesBtn.attributes('aria-expanded')).toBe('false')
    expect(settingsBtn.attributes('aria-expanded')).toBe('false')

    const usersDropdown = usersBtn.element.nextElementSibling as HTMLElement
    const rolesDropdown = rolesBtn.element.nextElementSibling as HTMLElement
    const settingsDropdown = settingsBtn.element.nextElementSibling as HTMLElement

    // All dropdowns (including nested) remain mounted; active group is open, inactive are collapsed & inert
    expect(usersDropdown.className).toContain('grid-rows-[1fr]')
    expect(usersDropdown.className).toContain('opacity-100')
    expect(usersDropdown.className).toContain('duration-200')
    expect(usersDropdown.className).toContain('ease-out')
    expect(usersDropdown.hasAttribute('inert')).toBe(false)

    expect(rolesDropdown.className).toContain('grid-rows-[0fr]')
    expect(rolesDropdown.className).toContain('opacity-0')
    expect(rolesDropdown.hasAttribute('inert')).toBe(true)

    expect(settingsDropdown.className).toContain('grid-rows-[0fr]')
    expect(settingsDropdown.className).toContain('opacity-0')
    expect(settingsDropdown.hasAttribute('inert')).toBe(true)

    // Clicking Settings opens Settings and closes Users simultaneously
    await settingsBtn.trigger('click')

    expect(settingsBtn.attributes('aria-expanded')).toBe('true')
    expect(usersBtn.attributes('aria-expanded')).toBe('false')
    expect(settingsDropdown.className).toContain('grid-rows-[1fr]')
    expect(settingsDropdown.className).toContain('opacity-100')
    expect(settingsDropdown.hasAttribute('inert')).toBe(false)
    expect(usersDropdown.className).toContain('grid-rows-[0fr]')
    expect(usersDropdown.className).toContain('opacity-0')
    expect(usersDropdown.hasAttribute('inert')).toBe(true)

    wrapper.unmount()
  })
})
