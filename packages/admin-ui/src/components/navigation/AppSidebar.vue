<script setup lang="ts">
import { navigationHref } from '@/lib/navigation'
import { watch } from 'vue'
import { PanelLeft } from '@lucide/vue'
import type { NavItem } from '@/types/navigation'
import { useAdminUi } from '@/composables/useAdminUi'

import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

import { cn } from '@/lib/cn'
import SidebarGroup from './SidebarGroup.vue'
import SidebarLink from './SidebarLink.vue'
import { useSidebarNavigation } from './useSidebarNavigation'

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

const { sections, openGroups, toggleGroup, isGroupOpen, isHrefActive, isItemActive } =
  useSidebarNavigation(
    () => props.navigation ?? config.value.navigation,
    () => props.currentPath,
  )
watch(
  () => props.currentPath,
  () => sidebar.setMobileOpen(false),
)

function expandGroup(item: NavItem) {
  sidebar.setCollapsed(false)
  if (!isGroupOpen(item)) toggleGroup(item.id)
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
        <PanelLeft class="size-5 shrink-0" aria-hidden="true" />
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
            <SidebarGroup
              v-if="item.children?.length"
              :item="item"
              :collapsed="sidebar.collapsed.value"
              :open-groups="openGroups"
              :is-item-active="isItemActive"
              :is-href-active="isHrefActive"
              @toggle="toggleGroup"
              @expand="expandGroup"
              @navigate="handleLinkClick"
            >
              <template v-if="$slots['nav-link']" #nav-link="slotProps"
                ><slot name="nav-link" v-bind="slotProps" /></template
            ></SidebarGroup>
            <SidebarLink
              v-else
              :item="item"
              :collapsed="sidebar.collapsed.value"
              :active="isItemActive(item)"
              @navigate="handleLinkClick"
            >
              <template v-if="$slots['nav-link']" #nav-link="slotProps"
                ><slot name="nav-link" v-bind="slotProps" /></template
            ></SidebarLink>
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
              <SidebarGroup
                v-if="item.children?.length"
                :item="item"
                mobile
                :open-groups="openGroups"
                :is-item-active="isItemActive"
                :is-href-active="isHrefActive"
                @toggle="toggleGroup"
                @expand="expandGroup"
                @navigate="handleLinkClick"
              >
                <template v-if="$slots['nav-link']" #nav-link="slotProps"
                  ><slot name="nav-link" v-bind="slotProps" /></template
              ></SidebarGroup>
              <SidebarLink
                v-else
                :item="item"
                mobile
                :active="isItemActive(item)"
                @navigate="handleLinkClick"
              >
                <template v-if="$slots['nav-link']" #nav-link="slotProps"
                  ><slot name="nav-link" v-bind="slotProps" /></template
              ></SidebarLink>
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
