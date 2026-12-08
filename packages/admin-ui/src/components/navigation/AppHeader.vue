<script setup lang="ts">
import { computed } from 'vue'
import { Bell, Menu, Moon, Search, Sun } from '@lucide/vue'
import type { AdminNotification, AdminUser, BreadcrumbItem } from '@/types/navigation'
import { useAdminUi } from '@/composables/useAdminUi'
import Breadcrumbs from './Breadcrumbs.vue'
import UserMenu from './UserMenu.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

const props = withDefaults(
  defineProps<{
    breadcrumbs?: BreadcrumbItem[]
    user?: AdminUser
    notifications?: AdminNotification[]
    showCommandTrigger?: boolean
  }>(),
  {
    breadcrumbs: () => [],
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

const { sidebar, theme } = useAdminUi()
const unreadCount = computed(() => props.notifications.filter((n) => !n.read).length)
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 lg:px-6"
  >
    <div class="flex min-w-0 items-center gap-3">
      <button
        type="button"
        aria-label="Open navigation menu"
        class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden cursor-pointer"
        @click="sidebar.setMobileOpen(true)"
      >
        <Menu class="h-4 w-4" aria-hidden="true" />
      </button>

      <slot name="breadcrumbs">
        <Breadcrumbs
          :items="breadcrumbs"
          @navigate="(href, ev) => emit('navigate', href, ev)"
        >
          <template v-if="$slots['breadcrumb-link']" #link="{ item }">
            <slot name="breadcrumb-link" :item="item" />
          </template>
        </Breadcrumbs>
      </slot>
    </div>

    <div class="flex items-center gap-2">
      <slot name="actions" />

      <button
        v-if="showCommandTrigger"
        type="button"
        class="hidden h-9 items-center gap-2 rounded-md border border-border bg-background px-3 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex cursor-pointer"
        @click="emit('openCommandPalette')"
      >
        <Search class="h-3.5 w-3.5" aria-hidden="true" />
        <span>Search...</span>
        <kbd class="rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium">
          Ctrl+K
        </kbd>
        <span class="sr-only">Open command palette</span>
      </button>

      <button
        type="button"
        :aria-label="
          theme.resolvedTheme.value === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        "
        class="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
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
              class="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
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
                :class="['px-4 py-3 text-sm', !note.read && 'bg-accent/30']"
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
