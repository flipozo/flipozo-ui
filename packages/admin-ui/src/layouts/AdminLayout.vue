<script setup lang="ts">
import { ref } from 'vue'
import type {
  AdminNotification,
  AdminUser,
  BreadcrumbItem,
  CommandAction,
} from '@/types/navigation'
import { useAdminUi } from '@/composables/useAdminUi'
import AppSidebar from '@/components/navigation/AppSidebar.vue'
import AppHeader from '@/components/navigation/AppHeader.vue'
import CommandPalette from '@/components/navigation/CommandPalette.vue'

withDefaults(
  defineProps<{
    currentPath?: string
    breadcrumbs?: BreadcrumbItem[]
    user?: AdminUser
    notifications?: AdminNotification[]
    commandActions?: CommandAction[]
    showCommandPalette?: boolean
  }>(),
  {
    currentPath: '/',
    breadcrumbs: () => [],
    notifications: () => [],
    commandActions: () => [],
    showCommandPalette: true,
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
  <div class="flex min-h-screen w-full max-w-full bg-background text-foreground">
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

    <div class="flex min-w-0 flex-1 flex-col">
      <AppHeader
        :breadcrumbs="breadcrumbs"
        :user="user"
        :notifications="notifications"
        :show-command-trigger="showCommandPalette"
        @open-command-palette="commandOpen = true"
        @logout="emit('logout')"
        @profile="emit('profile')"
        @navigate="(href, ev) => emit('navigate', href, ev)"
        @mark-all-notifications-read="emit('markAllNotificationsRead')"
      >
        <template v-if="$slots.breadcrumbs" #breadcrumbs>
          <slot name="breadcrumbs" />
        </template>
        <template v-if="$slots['breadcrumb-link']" #breadcrumb-link="slotProps">
          <slot name="breadcrumb-link" v-bind="slotProps" />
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

      <main class="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6">
        <div class="mx-auto w-full max-w-7xl space-y-6">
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
