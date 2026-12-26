<script setup lang="ts">
import type { NavItem } from '@/types/navigation'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/cn'
defineSlots<{
  'nav-link'?: (props: {
    item: NavItem
    active: boolean
    collapsed: boolean
    mobile?: boolean
    submenu?: boolean
    linkClass: string
  }) => unknown
}>()
import { ChevronRight } from '@lucide/vue'
import SidebarSubMenu from './SidebarSubMenu.vue'
const props = defineProps<{
  item: NavItem
  openGroups: string[]
  collapsed?: boolean
  mobile?: boolean
  isHrefActive: (href?: string) => boolean
  isItemActive: (item: NavItem) => boolean
}>()
const emit = defineEmits<{
  toggle: [id: string]
  expand: [item: NavItem]
  navigate: [item: NavItem, event: MouseEvent]
}>()
function isGroupOpen(item: NavItem) {
  return props.openGroups.includes(item.id)
}
</script>
<template>
  <Tooltip v-if="collapsed">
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
        @click="emit('expand', item)"
      >
        <component :is="item.icon" v-if="item.icon" class="size-4" aria-hidden="true" />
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
          'flex w-full items-center gap-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer',
          mobile ? 'h-9 px-2' : 'px-2.5 py-2',
          isItemActive(item)
            ? 'bg-sidebar-accent font-semibold text-foreground'
            : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
        )
      "
      @click="emit('toggle', item.id)"
    >
      <component :is="item.icon" v-if="item.icon" class="size-4 shrink-0" aria-hidden="true" />
      <span class="flex-1 truncate text-left">{{ item.label }}</span>
      <ChevronRight
        :class="
          cn(
            'size-3.5 shrink-0 transition-transform duration-200',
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
        <div
          class="relative mt-1.5 ml-4 pl-3 before:pointer-events-none before:absolute before:left-0 before:top-2 before:bottom-2 before:w-px before:bg-sidebar-border before:content-['']"
        >
          <SidebarSubMenu
            :items="item.children ?? []"
            :compact="mobile"
            :show-active-indicator="!mobile"
            :open-groups="openGroups"
            :is-href-active="isHrefActive"
            :is-item-active="isItemActive"
            @toggle="emit('toggle', $event)"
            @navigate="(child, event) => emit('navigate', child, event)"
          >
            <template v-if="$slots['nav-link']" #nav-link="slotProps">
              <slot name="nav-link" v-bind="slotProps" />
            </template>
          </SidebarSubMenu>
        </div>
      </div>
    </div>
  </div>
</template>
