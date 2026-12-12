<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronRight, PanelLeft } from '@lucide/vue'
import type { NavItem } from '@/types/navigation'
import { useAdminUi } from '@/composables/useAdminUi'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/cn'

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

const navItems = computed(() =>
  (props.navigation ?? config.value.navigation).filter((item) => item.visible !== false),
)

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

function syncOpenGroupsWithRoute() {
  const activeGroupIds = navItems.value
    .filter((item) => item.children?.some((c) => isHrefActive(c.href)))
    .map((item) => item.id)
  if (activeGroupIds.length === 0) return
  openGroups.value = Array.from(new Set([...openGroups.value, ...activeGroupIds]))
}

watch(() => props.currentPath, syncOpenGroupsWithRoute, { immediate: true })

function toggleGroup(id: string) {
  openGroups.value = openGroups.value.includes(id)
    ? openGroups.value.filter((g) => g !== id)
    : [...openGroups.value, id]
}

function isGroupOpen(item: NavItem): boolean {
  return openGroups.value.includes(item.id)
}

function isHrefActive(href?: string): boolean {
  if (!href) return false
  if (href === '/') return props.currentPath === '/'
  return props.currentPath === href || props.currentPath.startsWith(`${href}/`)
}

function isItemActive(item: NavItem): boolean {
  if (isHrefActive(item.href)) return true
  return Boolean(item.children?.some((c) => isHrefActive(c.href)))
}

function isModifiedClick(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0
}

function handleLinkClick(item: NavItem, event: MouseEvent) {
  if (item.disabled || !item.href) {
    event.preventDefault()
    return
  }
  sidebar.setMobileOpen(false)
  if (item.external || isModifiedClick(event)) return
  emit('navigate', item.href, event)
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
        @click="sidebar.toggleCollapsed"
      >
        <PanelLeft class="h-5 w-5 shrink-0" aria-hidden="true" />
        <span
          :class="
            cn(
              'truncate text-base font-medium transition-opacity duration-200',
              sidebar.collapsed.value ? 'w-0 opacity-0' : 'opacity-100',
            )
          "
        >
          Navigation
        </span>
      </button>
    </div>

    <nav class="flex flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto p-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cfd4dc] [&::-webkit-scrollbar-button]:hidden">
      <div
        v-for="(section, sIdx) in sections"
        :key="section.title || `sec-${sIdx}`"
        class="flex flex-col gap-1"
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
                    @click="sidebar.setCollapsed(false); if (!isGroupOpen(item)) toggleGroup(item.id)"
                  >
                    <component :is="item.icon" v-if="item.icon" class="h-4 w-4" aria-hidden="true" />
                    <span v-else class="text-xs">{{ item.label.slice(0, 2) }}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">{{ item.label }}</TooltipContent>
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
                  v-if="isGroupOpen(item)"
                  class="mt-1.5 ml-4 border-l border-sidebar-border pl-3"
                >
                  <ul class="space-y-1">
                    <li v-for="child in item.children" :key="child.id" class="relative">
                      <span
                        v-if="isHrefActive(child.href)"
                        class="absolute -left-[13px] top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-sidebar-primary"
                        aria-hidden="true"
                      />
                      <slot
                        name="nav-link"
                        :item="child"
                        :active="isHrefActive(child.href)"
                        :collapsed="false"
                      >
                        <a
                          :href="child.disabled ? undefined : child.href"
                          :aria-current="isHrefActive(child.href) ? 'page' : undefined"
                          :class="
                            cn(
                              'block rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors',
                              isHrefActive(child.href)
                                ? 'bg-sidebar-accent font-semibold text-foreground'
                                : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                            )
                          "
                          @click="handleLinkClick(child, $event)"
                        >
                          {{ child.label }}
                        </a>
                      </slot>
                    </li>
                  </ul>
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
                  >
                    <a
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
                      <component :is="item.icon" v-if="item.icon" class="h-4 w-4" aria-hidden="true" />
                      <span v-else class="text-xs">{{ item.label.slice(0, 2) }}</span>
                    </a>
                  </slot>
                </TooltipTrigger>
                <TooltipContent side="right">{{ item.label }}</TooltipContent>
              </Tooltip>

              <div v-else>
                <slot
                  name="nav-link"
                  :item="item"
                  :active="isItemActive(item)"
                  :collapsed="false"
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
    <SheetContent side="left" class="w-64 bg-sidebar p-0 text-sidebar-foreground">
      <SheetTitle class="sr-only">{{ config.appName }} navigation</SheetTitle>
      <SheetDescription class="sr-only">Primary application navigation menu</SheetDescription>

      <div class="flex h-12 items-center border-b border-sidebar-border px-4">
        <span class="text-sm font-semibold text-sidebar-foreground">Navigation</span>
      </div>

      <nav aria-label="Mobile navigation" class="flex-1 space-y-4 overflow-y-auto p-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cfd4dc] [&::-webkit-scrollbar-button]:hidden">
        <div
          v-for="(section, sIdx) in sections"
          :key="section.title || `m-sec-${sIdx}`"
          class="space-y-1.5"
        >
          <div
            v-if="section.title"
            class="px-2.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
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
                      'flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors',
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
                  v-if="isGroupOpen(item)"
                  class="mt-1.5 ml-4 border-l border-sidebar-border pl-3"
                >
                  <ul class="space-y-1">
                    <li v-for="child in item.children" :key="child.id">
                      <slot
                        name="nav-link"
                        :item="child"
                        :active="isHrefActive(child.href)"
                        :collapsed="false"
                      >
                        <a
                          :href="child.disabled ? undefined : child.href"
                          :aria-current="isHrefActive(child.href) ? 'page' : undefined"
                          :aria-disabled="child.disabled ? 'true' : undefined"
                          :target="child.external ? '_blank' : undefined"
                          :rel="child.external ? 'noopener noreferrer' : undefined"
                          :class="
                            cn(
                              'block rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors',
                              isHrefActive(child.href)
                                ? 'bg-sidebar-accent font-semibold text-foreground'
                                : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                              child.disabled && 'pointer-events-none opacity-50',
                            )
                          "
                          @click="handleLinkClick(child, $event)"
                        >
                          {{ child.label }}
                        </a>
                      </slot>
                    </li>
                  </ul>
                </div>
              </template>
              <slot
                v-else
                name="nav-link"
                :item="item"
                :active="isItemActive(item)"
                :collapsed="false"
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
                    <component :is="item.icon" v-if="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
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
