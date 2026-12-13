import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { NavItem } from './navigation'

export interface AdminUiConfig {
  appName: string
  version?: string
  logoUrl?: string
  homeHref?: string
  storageKey: string
  navigation: NavItem[]
  headerNavigation?: NavItem[]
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
