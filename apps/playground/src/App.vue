<script setup lang="ts">
import { computed, defineComponent, ref } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { RotateCcw } from '@lucide/vue'
import {
  AdminLayout,
  AdminUiProvider,
  Badge,
  Button,
  useToast,
  type AdminNotification,
  type BreadcrumbItem,
  type CommandAction,
} from '@flipozo/admin-ui'
import { adminConfig, demoUser } from '@/config/admin'
import { resetDemoData } from '@/services/mock-api'

const route = useRoute()
const router = useRouter()

const notifications = ref<AdminNotification[]>([
  {
    id: 'n-1',
    title: 'New enterprise signup',
    description: 'Northwind Corp upgraded to the annual plan.',
    time: '4 minutes ago',
    read: false,
  },
  {
    id: 'n-2',
    title: 'Weekly export completed',
    description: 'Orders CSV archive is ready for download.',
    time: '1 hour ago',
    read: true,
  },
])

const breadcrumbs = computed<BreadcrumbItem[]>(() => {
  const items: BreadcrumbItem[] = [{ label: 'Admin', href: '/' }]
  if (route.path !== '/') {
    items.push({ label: String(route.meta.title || 'Page') })
  }
  return items
})

const ShellWrapper = defineComponent({
  setup(_, { slots }) {
    const toast = useToast()

    const commandActions: CommandAction[] = [
      {
        id: 'reset-demo',
        label: 'Reset Demo Data',
        group: 'Demo',
        icon: RotateCcw,
        onSelect: () => {
          resetDemoData()
          toast.success('Demo data reset', 'All mock records have been restored.')
        },
      },
    ]

    function handleLogout() {
      toast.info('Signed out (simulated)', 'Redirecting to demo login page.')
      router.push('/login')
    }

    function handleReset() {
      resetDemoData()
      toast.success('Demo data reset', 'All mock records have been restored.')
    }

    function markAllRead() {
      notifications.value = notifications.value.map((n) => ({ ...n, read: true }))
    }

    return () =>
      slots.default?.({
        commandActions,
        handleLogout,
        handleReset,
        markAllRead,
      })
  },
})
</script>

<template>
  <AdminUiProvider :config="adminConfig">
    <RouterView v-if="route.meta.public" />

    <ShellWrapper v-else v-slot="{ commandActions, handleLogout, handleReset, markAllRead }">
      <AdminLayout
        :current-path="route.path"
        :breadcrumbs="breadcrumbs"
        :user="demoUser"
        :notifications="notifications"
        :command-actions="commandActions"
        :no-padding="Boolean(route.meta.noPadding)"
        @navigate="(href) => router.push(href)"
        @logout="handleLogout"
        @profile="router.push('/settings')"
        @mark-all-notifications-read="markAllRead"
      >
        <template #nav-link="{ item, active, collapsed }">
          <RouterLink
            :to="item.href || '/'"
            :aria-current="active ? 'page' : undefined"
            :class="[
              'flex items-center rounded-lg text-sm font-medium transition-colors select-none',
              collapsed ? 'w-full justify-center p-2' : 'justify-between gap-2.5 px-2.5 py-2',
              active
                ? 'bg-sidebar-accent font-semibold text-sidebar-primary'
                : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-primary',
            ]"
          >
            <span class="flex min-w-0 items-center gap-2.5">
              <component :is="item.icon" v-if="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
            </span>
            <Badge
              v-if="!collapsed && item.badge !== undefined"
              :variant="active ? 'secondary' : 'outline'"
              class="px-1.5 py-0 text-[10px]"
            >
              {{ item.badge }}
            </Badge>
          </RouterLink>
        </template>

        <template #header-actions>
          <Button variant="outline" size="sm" @click="handleReset">
            <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
            <span class="hidden sm:inline">Reset Demo</span>
          </Button>
        </template>

        <RouterView />
      </AdminLayout>
    </ShellWrapper>
  </AdminUiProvider>
</template>
