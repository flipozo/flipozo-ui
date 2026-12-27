import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { AdminUiProvider, useSidebar, SettingsLayout, SortableList } from '../src'

describe('Scoped navigation', () => {
  it('reloads persisted and default preferences when switching account keys', async () => {
    const config = (storageKey: string) => ({ appName: 'App', storageKey, navigation: [] })
    let sidebar!: ReturnType<typeof useSidebar>
    const Child = {
      setup() {
        sidebar = useSidebar()
        return () => h('div')
      },
    }
    const view = mount(AdminUiProvider, {
      props: { config: config('first') },
      slots: { default: () => h(Child) },
    })
    try {
      sidebar.setCollapsed(true)
      sidebar.setMobileOpen(true)
      await view.setProps({ config: config('second') })
      expect(sidebar.collapsed.value).toBe(false)
      expect(sidebar.mobileOpen.value).toBe(false)
      expect(localStorage.getItem('second:sidebar-collapsed')).toBeNull()
      sidebar.setCollapsed(false)
      await view.setProps({ config: config('first') })
      expect(sidebar.collapsed.value).toBe(true)
      await view.setProps({ config: config('second') })
      expect(sidebar.collapsed.value).toBe(false)
    } finally {
      view.unmount()
      localStorage.removeItem('first:sidebar-collapsed')
      localStorage.removeItem('second:sidebar-collapsed')
    }
  })
  it('renders the active branch on desktop and in the settings drawer', async () => {
    const leaves = [
      { id: 'a', label: 'First' },
      { id: 'b', label: 'Second' },
    ]
    const items = [
      {
        id: 'one',
        label: 'General',
        children: [{ id: 'two', label: 'Billing', children: leaves }],
      },
      { id: 'other', label: 'Other', children: [{ id: 'third', label: 'Third' }] },
    ]
    const view = mount(SettingsLayout, {
      props: { items, modelValue: 'a' },
      attachTo: document.body,
    })
    try {
      expect(view.get('nav [aria-current=page]').text()).toBe('First')
      expect(view.findAll('nav [aria-expanded=true]')).toHaveLength(2)
      await view.get('nav [aria-expanded=false]').trigger('click')
      expect(view.get('nav [aria-current=page]').text()).toBe('First')
      await view.setProps({ modelValue: 'b' })
      expect(view.get('h1').text()).toBe('Second')
      await view.get('[aria-label="Open settings menu"]').trigger('click')
      await flushPromises()
      const drawer = document.querySelector('[role=dialog] nav')!
      expect(drawer.querySelector('[aria-current=page]')?.textContent?.trim()).toBe('Second')
      const first = Array.from(drawer.querySelectorAll('button')).find(
        (item) => item.textContent?.trim() === 'First',
      )!
      first.click()
      await nextTick()
      expect(view.emitted('update:modelValue')).toEqual([['a']])
    } finally {
      view.unmount()
    }
  })
  it('retains sortable keyboard movement and blocks disabled moves', async () => {
    const modelValue = [
      { id: 'a', label: 'One' },
      { id: 'b', label: 'Two' },
    ]
    const update = vi.fn()
    const view = mount(SortableList, { props: { modelValue, 'onUpdate:modelValue': update } })
    await view.get('li').trigger('keydown', { key: 'ArrowDown' })
    expect(update).toHaveBeenCalledWith([...modelValue].reverse())
    expect(view.get('[role=status]').text()).toBe('Moved One to position 2 of 2')
    await view.setProps({ disabled: true })
    await view.get('li').trigger('keydown', { key: 'ArrowDown' })
    expect(update).toHaveBeenCalledOnce()
    view.unmount()
  })
})
