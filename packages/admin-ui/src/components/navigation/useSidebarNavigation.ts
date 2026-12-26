import { visibleNavigation, matchesPath, hasActiveRoute } from '@/lib/navigation'
import { computed, ref, watch } from 'vue'
import type { NavItem } from '@/types/navigation'

interface NavSectionGroup {
  title?: string
  items: NavItem[]
}

export function useSidebarNavigation(items: () => NavItem[], currentPath: () => string) {
  const navItems = computed(() => visibleNavigation(items()))

  const sections = computed<NavSectionGroup[]>(() => {
    const result: NavSectionGroup[] = []
    for (const item of navItems.value) {
      const title = item.section
      const last = result[result.length - 1]
      if (!last || last.title !== title) {
        result.push({ title, items: [item] })
      } else {
        last.items.push(item)
      }
    }
    return result
  })

  const openGroups = ref<string[]>([])

  function collectActiveGroupIds(items: NavItem[]): string[] {
    const ids: string[] = []
    for (const item of items) {
      if (item.children && item.children.length > 0) {
        if (item.children.some((c) => hasActiveRoute(currentPath(), c))) {
          ids.push(item.id)
        }
        ids.push(...collectActiveGroupIds(item.children))
      }
    }
    return ids
  }

  function syncOpenGroupsWithRoute() {
    openGroups.value = collectActiveGroupIds(navItems.value)
  }

  watch([currentPath, navItems], syncOpenGroupsWithRoute, { immediate: true })

  function findAncestorPath(
    items: NavItem[],
    targetId: string,
    path: string[] = [],
  ): string[] | null {
    for (const item of items) {
      const nextPath = [...path, item.id]
      if (item.id === targetId) return nextPath
      if (item.children && item.children.length > 0) {
        const found = findAncestorPath(item.children, targetId, nextPath)
        if (found) return found
      }
    }
    return null
  }

  function toggleGroup(id: string) {
    const path = findAncestorPath(navItems.value, id)
    if (openGroups.value.includes(id)) {
      openGroups.value = path ? path.slice(0, -1) : []
    } else {
      openGroups.value = path ?? [id]
    }
  }

  function isGroupOpen(item: NavItem): boolean {
    return openGroups.value.includes(item.id)
  }

  function isHrefActive(href?: string): boolean {
    return matchesPath(currentPath(), href)
  }

  function isItemActive(item: NavItem): boolean {
    return item.children?.length ? hasActiveRoute(currentPath(), item) : isHrefActive(item.href)
  }

  return { sections, openGroups, toggleGroup, isGroupOpen, isHrefActive, isItemActive }
}
