import {
  BarChart3,
  Component,
  LayoutDashboard,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  Users,
} from '@lucide/vue'
import type { AdminUiConfig, AdminUser } from '@flipozo/admin-ui'

export const adminConfig: AdminUiConfig = {
  appName: 'Acme Admin',
  storageKey: 'acme-playground-admin',
  locale: 'en-US',
  headerNavigation: [
    { id: 'h-dashboard', label: 'Dashboard', href: '/' },
    {
      id: 'h-catalog',
      label: 'Catalog',
      href: '/products',
      children: [
        { id: 'h-products', label: 'Products', href: '/products' },
        { id: 'h-orders', label: 'Orders', href: '/orders' },
      ],
    },
    { id: 'h-users', label: 'Users', href: '/users' },
    { id: 'h-components', label: 'Components', href: '/components' },
    { id: 'h-settings', label: 'Settings', href: '/settings' },
  ],
  navigation: [
    { id: 'dashboard', label: 'Dashboard', href: '/', icon: LayoutDashboard, section: 'Overview' },
    {
      id: 'users',
      label: 'Users',
      href: '/users',
      icon: Users,
      badge: '12',
      section: 'Operations',
      children: [
        { id: 'users-list', label: 'All Users', href: '/users' },
        { id: 'users-new', label: 'Invite User', href: '/users/new' },
      ],
    },
    { id: 'products', label: 'Products', href: '/products', icon: Package, section: 'Operations' },
    { id: 'orders', label: 'Orders', href: '/orders', icon: ShoppingCart, section: 'Operations' },
    { id: 'components', label: 'Components', href: '/components', icon: Component, section: 'Design System' },
    { id: 'charts', label: 'Charts', href: '/charts', icon: BarChart3, section: 'Design System' },
    { id: 'theme', label: 'Theme Lab', href: '/theme', icon: Palette, section: 'Design System' },
    { id: 'settings', label: 'Settings', href: '/settings', icon: Settings, section: 'System' },
  ],
}

export const demoUser: AdminUser = {
  name: 'Elena Vance',
  email: 'elena.vance@example.com',
  role: 'Workspace Owner (Demo)',
}
