import { cn } from '@/lib/cn'

export interface SidebarLinkClassOptions {
  active: boolean
  collapsed?: boolean
  mobile?: boolean
  submenu?: boolean
  disabled?: boolean
}

export function getSidebarLinkClass(options: SidebarLinkClassOptions): string {
  const { active, collapsed = false, mobile = false, submenu = false, disabled = false } = options
  return cn(
    'flex items-center overflow-hidden whitespace-nowrap rounded-lg text-sm font-medium transition-colors select-none',
    submenu && !collapsed ? 'py-1.5' : 'h-9',
    collapsed
      ? 'w-full justify-center'
      : ['justify-between gap-2.5', mobile ? 'px-2' : 'px-2.5'],
    active
      ? [
          'font-semibold text-foreground',
          submenu ? 'hover:bg-sidebar-accent' : 'bg-sidebar-accent',
        ]
      : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
    disabled && 'pointer-events-none opacity-50',
  )
}
