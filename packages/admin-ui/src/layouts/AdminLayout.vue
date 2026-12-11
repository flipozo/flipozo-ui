<script setup lang="ts">
import { ref } from 'vue'
import type {
  AdminNotification,
  AdminUser,
  BreadcrumbItem,
  CommandAction,
  NavItem,
} from '@/types/navigation'
import { useAdminUi } from '@/composables/useAdminUi'
import AppSidebar from '@/components/navigation/AppSidebar.vue'
import AppHeader from '@/components/navigation/AppHeader.vue'
import Breadcrumbs from '@/components/navigation/Breadcrumbs.vue'
import CommandPalette from '@/components/navigation/CommandPalette.vue'

withDefaults(
  defineProps<{
    currentPath?: string
    breadcrumbs?: BreadcrumbItem[]
    user?: AdminUser
    notifications?: AdminNotification[]
    commandActions?: CommandAction[]
    headerNavigation?: NavItem[]
    showCommandPalette?: boolean
    noPadding?: boolean
  }>(),
  {
    currentPath: '/',
    breadcrumbs: () => [],
    notifications: () => [],
    commandActions: () => [],
    showCommandPalette: true,
    noPadding: false,
  },
)

const emit = defineEmits<{
  navigate: [href: string, event?: MouseEvent]
  logout: []
  profile: []
  markAllNotificationsRead: []
}>()

const { config } = useAdminUi()
const commandOpen = ref(false)
</script>

<template>
  <div class="flex h-screen w-full max-w-full flex-col bg-background text-foreground">
    <AppHeader
      :current-path="currentPath"
      :user="user"
      :notifications="notifications"
      :header-navigation="headerNavigation"
      :show-command-trigger="showCommandPalette"
      @open-command-palette="commandOpen = true"
      @logout="emit('logout')"
      @profile="emit('profile')"
      @navigate="(href, ev) => emit('navigate', href, ev)"
      @mark-all-notifications-read="emit('markAllNotificationsRead')"
    >
      <template v-if="$slots.logo" #logo>
        <slot name="logo" />
      </template>
      <template v-if="$slots['header-link']" #header-link="slotProps">
        <slot name="header-link" v-bind="slotProps" />
      </template>
      <template v-if="$slots['header-actions']" #actions>
        <slot name="header-actions" />
      </template>
      <template v-if="$slots.notifications" #notifications>
        <slot name="notifications" />
      </template>
      <template v-if="$slots['user-menu']" #user-menu>
        <slot name="user-menu" />
      </template>
    </AppHeader>

    <div class="relative flex min-w-0 flex-1 overflow-hidden">
      <AppSidebar
        :current-path="currentPath"
        @navigate="(href, ev) => emit('navigate', href, ev)"
      >
        <template v-if="$slots['nav-link']" #nav-link="slotProps">
          <slot name="nav-link" v-bind="slotProps" />
        </template>
        <template v-if="$slots['sidebar-footer']" #footer="slotProps">
          <slot name="sidebar-footer" v-bind="slotProps" />
        </template>
      </AppSidebar>

      <main
        :class="
          noPadding
            ? 'flex min-w-0 flex-1 flex-col overflow-hidden bg-background'
            : 'min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:px-8 lg:pt-8 lg:pb-16 [scrollbar-gutter:stable]'
        "
      >
        <template v-if="noPadding">
          <slot />
        </template>
        <div v-else class="w-full space-y-6">
          <slot name="breadcrumbs">
            <Breadcrumbs
              v-if="breadcrumbs.length > 0"
              :items="breadcrumbs"
              @navigate="(href, ev) => emit('navigate', href, ev)"
            >
              <template v-if="$slots['breadcrumb-link']" #link="{ item }">
                <slot name="breadcrumb-link" :item="item" />
              </template>
            </Breadcrumbs>
          </slot>

          <slot />
        </div>
      </main>
    </div>

    <CommandPalette
      v-if="showCommandPalette"
      v-model:open="commandOpen"
      :navigation="config.navigation"
      :actions="commandActions"
      @navigate="(href) => emit('navigate', href)"
    />
  </div>
</template>
