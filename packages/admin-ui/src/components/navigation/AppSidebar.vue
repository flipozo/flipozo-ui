<script setup lang="ts">
import { visibleNavigation, matchesPath, hasActiveRoute, navigationHref } from '@/lib/navigation'
import { computed, ref, watch } from 'vue'
import { ChevronRight, PanelLeft } from '@lucide/vue'
import type { NavItem } from '@/types/navigation'
import { useAdminUi } from '@/composables/useAdminUi'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/cn'
import SidebarSubMenu from './SidebarSubMenu.vue'

const props = withDefaults(
  defineProps<{
    currentPath?: string
    navigation?: NavItem[]
  }>(),
  {
    currentPath: '/',
  },
)

const emit = defineEmits<{
  navigate: [href: string, event: MouseEvent]
}>()

const { config, sidebar } = useAdminUi()

const navItems = computed(() => visibleNavigation(props.navigation ?? config.value.navigation))

interface NavSectionGroup {
  title?: string
  items: NavItem[]
}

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
      if (item.children.some((c) => hasActiveRoute(props.currentPath, c))) {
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

watch(
  () => props.currentPath,
  () => sidebar.setMobileOpen(false),
)
watch(() => props.currentPath, syncOpenGroupsWithRoute, { immediate: true })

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

function expandGroup(item: NavItem) {
  sidebar.setCollapsed(false)
  if (!isGroupOpen(item)) toggleGroup(item.id)
}

function isGroupOpen(item: NavItem): boolean {
  return openGroups.value.includes(item.id)
}

function isHrefActive(href?: string): boolean {
  return matchesPath(props.currentPath, href)
}

function isItemActive(item: NavItem): boolean {
  return item.children?.length ? hasActiveRoute(props.currentPath, item) : isHrefActive(item.href)
}

function handleLinkClick(item: NavItem, event: MouseEvent) {
  const destination = navigationHref(item, event)
  if (!destination) return
  sidebar.setMobileOpen(false)
  emit('navigate', destination, event)
}
</script>

<template>
  <!-- Desktop Sidebar (260px expanded, 64px collapsed) -->
  <aside
    aria-label="Primary navigation"
    :class="
      cn(
        'hidden lg:flex lg:flex-col lg:shrink-0 overflow-x-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-in-out will-change-[width]',
        sidebar.collapsed.value ? 'w-16' : 'w-[260px]',
      )
    "
  >
    <div class="shrink-0 border-b border-sidebar-border/70 px-4 py-3">
      <button
        type="button"
        :aria-label="sidebar.collapsed.value ? 'Expand navigation' : 'Collapse navigation'"
        class="flex h-7 w-full cursor-ew-resize items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-lg px-1.5 text-base font-medium text-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :class="{ 'justify-center': sidebar.collapsed.value }"
        @click="sidebar.toggleCollapsed"
      >
        <PanelLeft class="h-5 w-5 shrink-0" aria-hidden="true" />
        <span v-if="!sidebar.collapsed.value" class="truncate"> Navigation </span>
      </button>
    </div>

    <nav
      aria-label="Primary"
      class="flex flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto py-4"
      :class="
        sidebar.collapsed.value
          ? 'items-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          : 'px-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cfd4dc] [&::-webkit-scrollbar-button]:hidden'
      "
    >
      <div
        v-for="(section, sIdx) in sections"
        :key="section.title || `sec-${sIdx}`"
        class="flex flex-col gap-1"
        :class="{ 'w-9': sidebar.collapsed.value }"
      >
        <div
          v-if="sidebar.collapsed.value && sIdx > 0"
          class="my-1 border-t border-sidebar-border"
        />
        <div
          v-else-if="section.title && !sidebar.collapsed.value"
          class="whitespace-nowrap px-2.5 pt-2 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground select-none"
        >
          {{ section.title }}
        </div>

        <ul class="flex flex-col gap-1.5">
          <li v-for="item in section.items" :key="item.id" class="relative">
            <!-- Collapsible Group -->
            <template v-if="item.children && item.children.length > 0">
              <Tooltip v-if="sidebar.collapsed.value">
                <TooltipTrigger>
                  <button
                    type="button"
                    :aria-label="item.label"
                    :class="
                      cn(
                        'flex h-9 w-full items-center justify-center rounded-lg text-sm font-medium transition-colors cursor-pointer',
                        isItemActive(item)
                          ? 'bg-sidebar-accent font-semibold text-foreground'
                          : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                      )
                    "
                    @click="expandGroup(item)"
                  >
                    <component
                      :is="item.icon"
                      v-if="item.icon"
                      class="h-4 w-4"
                      aria-hidden="true"
                    />
                    <span v-else class="text-xs">{{ item.label.slice(0, 2) }}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" :side-offset="16">{{ item.label }}</TooltipContent>
              </Tooltip>

              <div v-else>
                <button
                  type="button"
                  :aria-expanded="isGroupOpen(item)"
                  :class="
                    cn(
                      'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer',
                      isItemActive(item)
                        ? 'bg-sidebar-accent font-semibold text-foreground'
                        : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                    )
                  "
                  @click="toggleGroup(item.id)"
                >
                  <component
                    :is="item.icon"
                    v-if="item.icon"
                    class="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span class="flex-1 truncate text-left">{{ item.label }}</span>
                  <ChevronRight
                    :class="
                      cn(
                        'h-3.5 w-3.5 shrink-0 transition-transform duration-200',
                        isGroupOpen(item) && 'rotate-90',
                      )
                    "
                    aria-hidden="true"
                  />
                </button>

                <div
                  :inert="!isGroupOpen(item)"
                  :class="
                    cn(
                      'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
                      isGroupOpen(item)
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'pointer-events-none grid-rows-[0fr] opacity-0',
                    )
                  "
                >
                  <div class="min-h-0 overflow-hidden">
                    <div class="mt-1.5 ml-4 border-l border-sidebar-border pl-3">
                      <SidebarSubMenu
                        :items="item.children"
                        :open-groups="openGroups"
                        :is-href-active="isHrefActive"
                        :is-item-active="isItemActive"
                        @toggle="toggleGroup"
                        @navigate="handleLinkClick"
                      >
                        <template #nav-link="slotProps">
                          <slot name="nav-link" v-bind="slotProps" />
                        </template>
                      </SidebarSubMenu>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- Direct Nav Link -->
            <template v-else>
              <Tooltip v-if="sidebar.collapsed.value">
                <TooltipTrigger>
                  <slot
                    name="nav-link"
                    :item="item"
                    :active="isItemActive(item)"
                    :collapsed="true"
                    :mobile="false"
                  >
                    <a
                      :aria-label="item.label"
                      :href="item.disabled ? undefined : item.href"
                      :aria-current="isItemActive(item) ? 'page' : undefined"
                      :aria-disabled="item.disabled ? 'true' : undefined"
                      :target="item.external ? '_blank' : undefined"
                      :rel="item.external ? 'noopener noreferrer' : undefined"
                      :class="
                        cn(
                          'flex h-9 w-full items-center justify-center rounded-lg text-sm font-medium transition-colors',
                          isItemActive(item)
                            ? 'bg-sidebar-accent font-semibold text-foreground'
                            : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                          item.disabled && 'pointer-events-none opacity-50',
                        )
                      "
                      @click="handleLinkClick(item, $event)"
                    >
                      <component
                        :is="item.icon"
                        v-if="item.icon"
                        class="h-4 w-4"
                        aria-hidden="true"
                      />
                      <span v-else class="text-xs">{{ item.label.slice(0, 2) }}</span>
                    </a>
                  </slot>
                </TooltipTrigger>
                <TooltipContent side="right" :side-offset="16">{{ item.label }}</TooltipContent>
              </Tooltip>

              <div v-else>
                <slot
                  name="nav-link"
                  :item="item"
                  :active="isItemActive(item)"
                  :collapsed="false"
                  :mobile="false"
                >
                  <a
                    :href="item.disabled ? undefined : item.href"
                    :aria-current="isItemActive(item) ? 'page' : undefined"
                    :aria-disabled="item.disabled ? 'true' : undefined"
                    :target="item.external ? '_blank' : undefined"
                    :rel="item.external ? 'noopener noreferrer' : undefined"
                    :class="
                      cn(
                        'flex h-9 items-center justify-between gap-2 rounded-lg px-2.5 text-sm font-medium transition-colors',
                        isItemActive(item)
                          ? 'bg-sidebar-accent font-semibold text-foreground'
                          : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                        item.disabled && 'pointer-events-none opacity-50',
                      )
                    "
                    @click="handleLinkClick(item, $event)"
                  >
                    <span class="flex min-w-0 items-center gap-2.5">
                      <component
                        :is="item.icon"
                        v-if="item.icon"
                        class="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span class="truncate">{{ item.label }}</span>
                    </span>
                    <Badge
                      v-if="item.badge !== undefined"
                      :variant="isItemActive(item) ? 'default' : 'outline'"
                      class="px-1.5 py-0 text-[10px]"
                    >
                      {{ item.badge }}
                    </Badge>
                  </a>
                </slot>
              </div>
            </template>
          </li>
        </ul>
      </div>
    </nav>

    <div v-if="$slots.footer" class="border-t border-sidebar-border p-3">
      <slot name="footer" :collapsed="sidebar.collapsed.value" />
    </div>
  </aside>

  <!-- Mobile Drawer Sidebar -->
  <Sheet :open="sidebar.mobileOpen.value" @update:open="sidebar.setMobileOpen($event)">
    <SheetContent side="left" class="w-64 gap-0 bg-sidebar p-0 text-sidebar-foreground">
      <SheetTitle class="sr-only">{{ config.appName }} navigation</SheetTitle>
      <SheetDescription class="sr-only">Primary application navigation menu</SheetDescription>

      <div class="flex h-12 items-center border-b border-sidebar-border px-4">
        <span class="text-sm font-semibold text-sidebar-foreground">Navigation</span>
      </div>

      <nav
        aria-label="Mobile navigation"
        class="flex-1 space-y-3 overflow-y-auto p-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cfd4dc] [&::-webkit-scrollbar-button]:hidden"
      >
        <div
          v-for="(section, sIdx) in sections"
          :key="section.title || `m-sec-${sIdx}`"
          class="space-y-1.5"
        >
          <div
            v-if="section.title"
            class="px-2 pt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            {{ section.title }}
          </div>
          <ul class="space-y-1">
            <li v-for="item in section.items" :key="item.id">
              <template v-if="item.children && item.children.length > 0">
                <button
                  type="button"
                  :aria-expanded="isGroupOpen(item)"
                  :class="
                    cn(
                      'flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm font-medium transition-colors',
                      isItemActive(item)
                        ? 'bg-sidebar-accent font-semibold text-foreground'
                        : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                    )
                  "
                  @click="toggleGroup(item.id)"
                >
                  <component
                    :is="item.icon"
                    v-if="item.icon"
                    class="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span class="flex-1 truncate text-left">{{ item.label }}</span>
                  <ChevronRight
                    :class="
                      cn(
                        'h-3.5 w-3.5 shrink-0 transition-transform duration-200',
                        isGroupOpen(item) && 'rotate-90',
                      )
                    "
                    aria-hidden="true"
                  />
                </button>
                <div
                  :inert="!isGroupOpen(item)"
                  :class="
                    cn(
                      'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
                      isGroupOpen(item)
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'pointer-events-none grid-rows-[0fr] opacity-0',
                    )
                  "
                >
                  <div class="min-h-0 overflow-hidden">
                    <div class="mt-1.5 ml-4 border-l border-sidebar-border pl-3">
                      <SidebarSubMenu
                        :items="item.children"
                        :open-groups="openGroups"
                        :is-href-active="isHrefActive"
                        :is-item-active="isItemActive"
                        :show-active-indicator="false"
                        compact
                        @toggle="toggleGroup"
                        @navigate="handleLinkClick"
                      >
                        <template #nav-link="slotProps">
                          <slot name="nav-link" v-bind="slotProps" />
                        </template>
                      </SidebarSubMenu>
                    </div>
                  </div>
                </div>
              </template>
              <slot
                v-else
                name="nav-link"
                :item="item"
                :active="isItemActive(item)"
                :collapsed="false"
                :mobile="true"
              >
                <a
                  :href="item.disabled ? undefined : item.href"
                  :aria-current="isItemActive(item) ? 'page' : undefined"
                  :aria-disabled="item.disabled ? 'true' : undefined"
                  :target="item.external ? '_blank' : undefined"
                  :rel="item.external ? 'noopener noreferrer' : undefined"
                  :class="
                    cn(
                      'flex h-9 items-center justify-between gap-2 rounded-lg px-2 text-sm font-medium transition-colors',
                      isItemActive(item)
                        ? 'bg-sidebar-accent font-semibold text-foreground'
                        : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                      item.disabled && 'pointer-events-none opacity-50',
                    )
                  "
                  @click="handleLinkClick(item, $event)"
                >
                  <span class="flex min-w-0 items-center gap-2.5">
                    <component
                      :is="item.icon"
                      v-if="item.icon"
                      class="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span class="truncate">{{ item.label }}</span>
                  </span>
                  <Badge
                    v-if="item.badge !== undefined"
                    :variant="isItemActive(item) ? 'default' : 'outline'"
                    class="px-1.5 py-0 text-[10px]"
                  >
                    {{ item.badge }}
                  </Badge>
                </a>
              </slot>
            </li>
          </ul>
        </div>
      </nav>

      <div v-if="$slots.footer" class="border-t border-sidebar-border p-3">
        <slot name="footer" :collapsed="false" />
      </div>
    </SheetContent>
  </Sheet>
</template>
