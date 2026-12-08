import {
  Component,
  LayoutDashboard,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-vue-next'
import type { AdminUiConfig, AdminUser } from '@flipozo/admin-ui'

export const adminConfig: AdminUiConfig = {
  appName: 'Acme Admin',
  storageKey: 'acme-playground-admin',
  defaultTheme: 'system',
  locale: 'en-US',
  navigation: [
    { id: 'dashboard', label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { id: 'users', label: 'Users', href: '/users', icon: Users, badge: '12' },
    { id: 'products', label: 'Products', href: '/products', icon: Package },
    { id: 'orders', label: 'Orders', href: '/orders', icon: ShoppingCart },
    { id: 'settings', label: 'Settings', href: '/settings', icon: Settings },
    { id: 'components', label: 'Components', href: '/components', icon: Component },
    { id: 'theme', label: 'Theme Lab', href: '/theme', icon: Palette },
  ],
}

export const demoUser: AdminUser = {
  name: 'Elena Vance',
  email: 'elena.vance@example.com',
  role: 'Workspace Owner (Demo)',
}
