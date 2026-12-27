import { inject, ref, watch, type ComputedRef } from 'vue'
import { ADMIN_UI_CONTEXT_KEY } from '@/types/config'

function readBoolStorage(key: string): boolean | null {
  if (typeof window === 'undefined') return null
  try {
    const val = window.localStorage.getItem(key)
    if (val === 'true') return true
    if (val === 'false') return false
    return null
  } catch {
    return null
  }
}

function writeBoolStorage(key: string, value: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, String(value))
  } catch {
    // Ignore unavailable storage
  }
}

export function createSidebarState(storageKey: ComputedRef<string> | string) {
  const getKey = () =>
    `${typeof storageKey === 'string' ? storageKey : storageKey.value}:sidebar-collapsed`

  const collapsed = ref(readBoolStorage(getKey()) ?? false)
  const mobileOpen = ref(false)

  if (typeof storageKey !== 'string') {
    watch(
      getKey,
      (key) => {
        collapsed.value = readBoolStorage(key) ?? false
        mobileOpen.value = false
      },
      { flush: 'sync' },
    )
  }

  function setCollapsed(value: boolean) {
    collapsed.value = value
    writeBoolStorage(getKey(), value)
  }

  function toggleCollapsed() {
    setCollapsed(!collapsed.value)
  }

  function setMobileOpen(value: boolean) {
    mobileOpen.value = value
  }

  return {
    collapsed,
    mobileOpen,
    setCollapsed,
    toggleCollapsed,
    setMobileOpen,
  }
}

export function useSidebar() {
  const ctx = inject(ADMIN_UI_CONTEXT_KEY, null)
  if (ctx) {
    return ctx.sidebar
  }
  return createSidebarState('admin-ui')
}
