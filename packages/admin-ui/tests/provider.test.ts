import { describe, expect, it, beforeEach } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { AdminUiProvider, useAdminUi, type AdminUiConfig } from '../src'

const makeConfig = (storageKey: string): AdminUiConfig => ({
  appName: 'Test App',
  storageKey,
  defaultTheme: 'light',
  navigation: [{ id: 'home', label: 'Home', href: '/' }],
})

describe('AdminUiProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('isolates state per provider instance and persists theme/sidebar', async () => {
    let ctxA: ReturnType<typeof useAdminUi> | undefined
    let ctxB: ReturnType<typeof useAdminUi> | undefined

    const ProbeA = defineComponent({
      setup() {
        ctxA = useAdminUi()
        return () => h('div', ctxA!.theme.resolvedTheme.value)
      },
    })

    const ProbeB = defineComponent({
      setup() {
        ctxB = useAdminUi()
        return () => h('div', ctxB!.theme.resolvedTheme.value)
      },
    })

    const wA = mount(AdminUiProvider, {
      props: { config: makeConfig('app-a') },
      slots: { default: () => h(ProbeA) },
    })

    const wB = mount(AdminUiProvider, {
      props: { config: makeConfig('app-b') },
      slots: { default: () => h(ProbeB) },
    })

    ctxA!.theme.setTheme('dark')
    ctxA!.sidebar.setCollapsed(true)
    ctxA!.toast.success('Saved')

    expect(localStorage.getItem('app-a:theme')).toBe('dark')
    expect(localStorage.getItem('app-a:sidebar-collapsed')).toBe('true')
    expect(ctxB!.theme.mode.value).toBe('light')
    expect(ctxB!.sidebar.collapsed.value).toBe(false)
    expect(ctxB!.toast.toasts.value.length).toBe(0)
    expect(ctxA!.toast.toasts.value.length).toBe(1)

    wA.unmount()
    wB.unmount()
  })
})
