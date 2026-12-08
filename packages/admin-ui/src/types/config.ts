import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { NavItem } from './navigation'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface AdminUiConfig {
  appName: string
  logoUrl?: string
  homeHref?: string
  storageKey: string
  navigation: NavItem[]
  headerNavigation?: NavItem[]
  defaultTheme?: ThemeMode
  locale?: string
}

export type ToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info'

export interface ToastMessage {
  id: string
  title: string
  description?: string
  variant: ToastVariant
  duration: number
}

export interface ToastOptions {
  title: string
  description?: string
  variant?: ToastVariant
  duration?: number
}

export interface AdminUiContext {
  config: ComputedRef<AdminUiConfig>
  theme: {
    mode: Ref<ThemeMode>
    resolvedTheme: ComputedRef<'light' | 'dark'>
    setTheme: (mode: ThemeMode) => void
    toggleTheme: () => void
  }
  sidebar: {
    collapsed: Ref<boolean>
    mobileOpen: Ref<boolean>
    toggleCollapsed: () => void
    setCollapsed: (value: boolean) => void
    setMobileOpen: (value: boolean) => void
  }
  toast: {
    toasts: Ref<ToastMessage[]>
    push: (options: ToastOptions) => string
    success: (title: string, description?: string) => string
    error: (title: string, description?: string) => string
    warning: (title: string, description?: string) => string
    info: (title: string, description?: string) => string
    dismiss: (id: string) => void
    clear: () => void
  }
}

export const ADMIN_UI_CONTEXT_KEY: InjectionKey<AdminUiContext> = Symbol('admin-ui-context')
