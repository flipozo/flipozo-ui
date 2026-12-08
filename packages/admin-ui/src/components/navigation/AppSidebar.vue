<script setup lang="ts">
import { computed } from 'vue'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-vue-next'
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

function isItemActive(item: NavItem): boolean {
  if (!item.href) return false
  if (item.href === '/') return props.currentPath === '/'
  return props.currentPath === item.href || props.currentPath.startsWith(`${item.href}/`)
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
  <!-- Desktop Sidebar -->
  <aside
    aria-label="Primary navigation"
    :class="
      cn(
        'hidden lg:flex lg:flex-col lg:shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200',
        sidebar.collapsed.value ? 'w-16' : 'w-64',
      )
    "
  >
    <div
      class="flex h-16 items-center justify-between border-b border-sidebar-border px-3"
    >
      <div class="flex min-w-0 items-center gap-2.5">
        <img
          v-if="config.logoUrl"
          :src="config.logoUrl"
          :alt="config.appName"
          class="h-7 w-7 shrink-0 rounded-md object-contain"
        />
        <div
          v-else
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground"
        >
          {{ config.appName.slice(0, 2).toUpperCase() }}
        </div>
        <span
          v-if="!sidebar.collapsed.value"
          class="truncate text-sm font-semibold tracking-tight"
        >
          {{ config.appName }}
        </span>
      </div>

      <button
        type="button"
        :aria-label="sidebar.collapsed.value ? 'Expand sidebar' : 'Collapse sidebar'"
        class="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        @click="sidebar.toggleCollapsed"
      >
        <PanelLeftOpen v-if="sidebar.collapsed.value" class="h-4 w-4" aria-hidden="true" />
        <PanelLeftClose v-else class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>

    <nav class="flex-1 space-y-1 overflow-y-auto p-2.5">
      <template v-for="item in navItems" :key="item.id">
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
                    'flex h-9 w-full items-center justify-center rounded-md text-sm font-medium transition-colors',
                    isItemActive(item)
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                      : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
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
                  'flex h-9 items-center justify-between gap-2 rounded-md px-3 text-sm font-medium transition-colors',
                  isItemActive(item)
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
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
                :variant="isItemActive(item) ? 'secondary' : 'outline'"
                class="px-1.5 py-0 text-[10px]"
              >
                {{ item.badge }}
              </Badge>
            </a>
          </slot>
        </div>
      </template>
    </nav>

    <div v-if="$slots.footer" class="border-t border-sidebar-border p-3">
      <slot name="footer" :collapsed="sidebar.collapsed.value" />
    </div>
  </aside>

  <!-- Mobile Drawer Sidebar -->
  <Sheet :open="sidebar.mobileOpen.value" @update:open="sidebar.setMobileOpen($event)">
    <SheetContent side="left" class="w-72 bg-sidebar p-0 text-sidebar-foreground">
      <SheetTitle class="sr-only">{{ config.appName }} navigation</SheetTitle>
      <SheetDescription class="sr-only">Primary application navigation menu</SheetDescription>

      <div class="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-4">
        <img
          v-if="config.logoUrl"
          :src="config.logoUrl"
          :alt="config.appName"
          class="h-7 w-7 shrink-0 rounded-md object-contain"
        />
        <div
          v-else
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground"
        >
          {{ config.appName.slice(0, 2).toUpperCase() }}
        </div>
        <span class="truncate text-sm font-semibold">{{ config.appName }}</span>
      </div>

      <nav aria-label="Mobile navigation" class="flex-1 space-y-1 overflow-y-auto p-3">
        <template v-for="item in navItems" :key="item.id">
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
                  'flex h-9 items-center justify-between gap-2 rounded-md px-3 text-sm font-medium transition-colors',
                  isItemActive(item)
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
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
                :variant="isItemActive(item) ? 'secondary' : 'outline'"
                class="px-1.5 py-0 text-[10px]"
              >
                {{ item.badge }}
              </Badge>
            </a>
          </slot>
        </template>
      </nav>

      <div v-if="$slots.footer" class="border-t border-sidebar-border p-3">
        <slot name="footer" :collapsed="false" />
      </div>
    </SheetContent>
  </Sheet>
</template>
