import { computed, inject, onBeforeUnmount, onMounted, ref, watch, type ComputedRef, type Ref } from 'vue'
import { ADMIN_UI_CONTEXT_KEY, type ThemeMode } from '@/types/config'

function readStorage(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Storage unavailable (e.g., private mode or quota exceeded)
  }
}

export function createThemeState(
  storageKey: ComputedRef<string> | string,
  defaultMode: ThemeMode = 'system',
) {
  const getKey = () =>
    `${typeof storageKey === 'string' ? storageKey : storageKey.value}:theme`

  const stored = readStorage(getKey())
  const initial: ThemeMode =
    stored === 'light' || stored === 'dark' || stored === 'system' ? stored : defaultMode

  const mode: Ref<ThemeMode> = ref(initial)
  const systemDark = ref(false)

  const resolvedTheme = computed<'light' | 'dark'>(() => {
    if (mode.value === 'system') {
      return systemDark.value ? 'dark' : 'light'
    }
    return mode.value
  })

  function applyTheme(resolved: 'light' | 'dark') {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('dark', resolved === 'dark')
  }

  let mediaQuery: MediaQueryList | null = null
  const handleMediaChange = (event: MediaQueryListEvent) => {
    systemDark.value = event.matches
  }

  onMounted(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      systemDark.value = mediaQuery.matches
      mediaQuery.addEventListener('change', handleMediaChange)
    }
    applyTheme(resolvedTheme.value)
  })

  onBeforeUnmount(() => {
    mediaQuery?.removeEventListener('change', handleMediaChange)
  })

  watch(resolvedTheme, (next) => {
    applyTheme(next)
  })

  function setTheme(next: ThemeMode) {
    mode.value = next
    writeStorage(getKey(), next)
    applyTheme(resolvedTheme.value)
  }

  function toggleTheme() {
    setTheme(resolvedTheme.value === 'dark' ? 'light' : 'dark')
  }

  return {
    mode,
    resolvedTheme,
    setTheme,
    toggleTheme,
  }
}

export function useTheme() {
  const ctx = inject(ADMIN_UI_CONTEXT_KEY, null)
  if (ctx) {
    return ctx.theme
  }
  return createThemeState('admin-ui', 'system')
}
