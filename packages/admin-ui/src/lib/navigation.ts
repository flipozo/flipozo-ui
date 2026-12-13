import type { NavItem } from '@/types/navigation'

export function visibleNavigation(items: NavItem[]): NavItem[] {
  return items.flatMap((item) => {
    if (item.visible === false) return []
    if (!item.children?.length) return [item]
    const children = visibleNavigation(item.children)
    return children.length ? [{ ...item, children }] : []
  })
}

export function matchesPath(current: string, href?: string, includeChildren = false): boolean {
  if (!href) return false
  const path = current.split(/[?#]/)[0]?.replace(/\/+$/, '') || '/'
  const target = href.split(/[?#]/)[0]?.replace(/\/+$/, '') || '/'
  return path === target || (includeChildren && target !== '/' && path.startsWith(target + '/'))
}

export function hasActiveRoute(current: string, item: NavItem): boolean {
  return (
    matchesPath(current, item.href, true) ||
    Boolean(item.children?.some((child) => hasActiveRoute(current, child)))
  )
}

export function isModifiedClick(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0
}

export function navigationHref(target: NavItem | string | undefined, event: MouseEvent) {
  const item: Partial<NavItem> | undefined = typeof target === 'string' ? { href: target } : target
  if (!item?.href || item.disabled) {
    event.preventDefault()
    return
  }
  if (!item.external && !isModifiedClick(event)) return item.href
}
