<script setup lang="ts">
import { computed, ref } from 'vue'
import { Bell, ChevronDown, Menu, Moon, Search, Sun } from '@lucide/vue'
import type { AdminNotification, AdminUser, NavItem } from '@/types/navigation'
import { useAdminUi } from '@/composables/useAdminUi'
import UserMenu from './UserMenu.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    currentPath?: string
    user?: AdminUser
    notifications?: AdminNotification[]
    headerNavigation?: NavItem[]
    showCommandTrigger?: boolean
  }>(),
  {
    currentPath: '/',
    notifications: () => [],
    showCommandTrigger: true,
  },
)

const emit = defineEmits<{
  openCommandPalette: []
  logout: []
  profile: []
  navigate: [href: string, event: MouseEvent]
  markAllNotificationsRead: []
}>()

const { config, sidebar, theme } = useAdminUi()
const unreadCount = computed(() => props.notifications.filter((n) => !n.read).length)
const centerNav = computed(() =>
  (props.headerNavigation ?? config.value.headerNavigation ?? []).filter(
    (item) => item.visible !== false,
  ),
)

function isActive(href?: string): boolean {
  if (!href) return false
  if (href === '/') return props.currentPath === '/'
  return props.currentPath === href || props.currentPath.startsWith(`${href}/`)
}

function hasActiveChild(item: NavItem): boolean {
  return Boolean(item.children?.some((child) => isActive(child.href)))
}

function isModifiedClick(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0
}

function handleLinkClick(href: string | undefined, event: MouseEvent) {
  if (!href || isModifiedClick(event)) return
  emit('navigate', href, event)
}

const openDropdownId = ref<string | null>(null)
let dropdownCloseTimer: ReturnType<typeof setTimeout> | null = null

function onDropdownEnter(id: string) {
  if (dropdownCloseTimer) {
    clearTimeout(dropdownCloseTimer)
    dropdownCloseTimer = null
  }
  openDropdownId.value = id
}

function onDropdownLeave(id: string) {
  dropdownCloseTimer = setTimeout(() => {
    if (openDropdownId.value === id) {
      openDropdownId.value = null
    }
  }, 120)
}
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 sm:px-4 lg:px-5"
  >
    <!-- Left: Mobile sidebar toggle + Brand logo -->
    <div class="flex min-w-0 items-center gap-2.5">
      <button
        type="button"
        aria-label="Open navigation menu"
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden cursor-pointer"
        @click="sidebar.setMobileOpen(true)"
      >
        <Menu class="h-4 w-4" aria-hidden="true" />
      </button>

      <slot name="logo">
        <a
          :href="config.homeHref || '/'"
          class="flex items-center gap-2.5 text-foreground no-underline"
          @click="handleLinkClick(config.homeHref || '/', $event)"
        >
          <img
            v-if="config.logoUrl"
            :src="config.logoUrl"
            :alt="config.appName"
            class="h-7 w-7 shrink-0 rounded-md object-contain"
          />
          <div
            v-else
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground"
          >
            {{ config.appName.slice(0, 2).toUpperCase() }}
          </div>
          <span class="truncate text-base font-bold text-foreground">
            {{ config.appName }}
          </span>
        </a>
      </slot>
    </div>

    <!-- Center: Optional horizontal header nav -->
    <nav
      v-if="centerNav.length > 0"
      aria-label="Header navigation"
      class="hidden items-center justify-center gap-1 py-2.5 lg:flex"
    >
      <template v-for="item in centerNav" :key="item.id">
        <DropdownMenu
          v-if="item.children && item.children.length > 0"
          :open="openDropdownId === item.id"
          :modal="false"
          @update:open="(val) => (openDropdownId = val ? item.id : null)"
        >
          <DropdownMenuTrigger>
            <button
              type="button"
              :class="
                cn(
                  'inline-flex items-center gap-1 rounded-lg px-3 py-[10px] text-sm font-medium leading-none transition-colors select-none hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                  isActive(item.href) || hasActiveChild(item) || openDropdownId === item.id
                    ? 'bg-muted font-semibold text-primary'
                    : 'text-foreground',
                )
              "
              @mouseenter="onDropdownEnter(item.id)"
              @mouseleave="onDropdownLeave(item.id)"
            >
              <span>{{ item.label }}</span>
              <ChevronDown
                :class="
                  cn(
                    'h-4 w-4 shrink-0 transition-transform duration-200',
                    openDropdownId === item.id && 'rotate-180',
                  )
                "
                aria-hidden="true"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            :side-offset="4"
            class="flex min-w-[170px] flex-col gap-0.5 rounded-lg border border-border bg-popover p-1.5"
            @mouseenter="onDropdownEnter(item.id)"
            @mouseleave="onDropdownLeave(item.id)"
          >
            <DropdownMenuItem
              v-for="child in item.children"
              :key="child.id"
              class="rounded-lg px-3 py-2 text-sm font-medium"
              @select="
                (ev) => {
                  openDropdownId = null
                  if (child.href) emit('navigate', child.href, ev as unknown as MouseEvent)
                }
              "
            >
              <span
                :class="isActive(child.href) ? 'font-semibold text-primary' : 'text-foreground'"
              >
                {{ child.label }}
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <slot v-else name="header-link" :item="item" :active="isActive(item.href)">
          <a
            :href="item.href || '#'"
            :aria-current="isActive(item.href) ? 'page' : undefined"
            :class="
              cn(
                'flex items-center rounded-lg px-3 py-[10px] text-sm font-medium leading-none transition-colors select-none hover:bg-muted hover:text-primary',
                isActive(item.href)
                  ? 'bg-muted font-semibold text-primary'
                  : 'text-foreground',
              )
            "
            @click="handleLinkClick(item.href, $event)"
          >
            {{ item.label }}
          </a>
        </slot>
      </template>
    </nav>

    <!-- Right: Actions, Command Search, Theme, Notifications, User Menu -->
    <div class="flex shrink-0 items-center gap-2">
      <slot name="actions" />

      <button
        v-if="showCommandTrigger"
        type="button"
        class="hidden h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex cursor-pointer"
        @click="emit('openCommandPalette')"
      >
        <Search class="h-3.5 w-3.5" aria-hidden="true" />
        <kbd class="rounded border border-border bg-muted px-1 py-0.5 text-[10px] font-medium">
          Ctrl K
        </kbd>
        <span class="sr-only">Open command palette</span>
      </button>

      <button
        type="button"
        :aria-label="
          theme.resolvedTheme.value === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        "
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        @click="theme.toggleTheme"
      >
        <Sun v-if="theme.resolvedTheme.value === 'dark'" class="h-4 w-4" aria-hidden="true" />
        <Moon v-else class="h-4 w-4" aria-hidden="true" />
      </button>

      <slot name="notifications">
        <Popover v-if="notifications.length > 0">
          <PopoverTrigger>
            <button
              type="button"
              aria-label="Notifications"
              class="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Bell class="h-4 w-4" aria-hidden="true" />
              <span
                v-if="unreadCount > 0"
                class="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary"
                aria-hidden="true"
              />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" class="w-80 p-0">
            <div class="flex items-center justify-between border-b border-border px-4 py-2.5">
              <span class="text-sm font-semibold">Notifications</span>
              <button
                v-if="unreadCount > 0"
                type="button"
                class="text-xs font-medium text-primary hover:underline cursor-pointer"
                @click="emit('markAllNotificationsRead')"
              >
                Mark all read
              </button>
            </div>
            <div class="max-h-72 divide-y divide-border overflow-y-auto">
              <div
                v-for="note in notifications"
                :key="note.id"
                :class="['px-4 py-3 text-sm', !note.read && 'bg-accent/60']"
              >
                <p class="font-medium text-foreground">{{ note.title }}</p>
                <p v-if="note.description" class="mt-0.5 text-xs text-muted-foreground">
                  {{ note.description }}
                </p>
                <p v-if="note.time" class="mt-1 text-[11px] text-muted-foreground">
                  {{ note.time }}
                </p>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </slot>

      <slot name="user-menu">
        <UserMenu
          v-if="user"
          :user="user"
          @logout="emit('logout')"
          @profile="emit('profile')"
        />
      </slot>
    </div>
  </header>
</template>
