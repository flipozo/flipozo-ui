<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import type { NavItem } from '@/types/navigation'
import { cn } from '@/lib/cn'
import { getSidebarLinkClass } from './sidebarLinkClass'

const props = withDefaults(
  defineProps<{
    items: NavItem[]
    openGroups: string[]
    isHrefActive: (href?: string) => boolean
    isItemActive: (item: NavItem) => boolean
    showActiveIndicator?: boolean
    compact?: boolean
  }>(),
  {
    showActiveIndicator: true,
    compact: false,
  },
)

const emit = defineEmits<{
  toggle: [id: string]
  navigate: [item: NavItem, event: MouseEvent]
}>()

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

function isOpen(id: string): boolean {
  return props.openGroups.includes(id)
}
</script>

<template>
  <ul class="space-y-1">
    <li v-for="child in items" :key="child.id" class="relative">
      <template v-if="child.children && child.children.length > 0">
        <button
          type="button"
          :aria-expanded="isOpen(child.id)"
          :class="
            cn(
              'flex w-full cursor-pointer items-center gap-2 rounded-lg py-1.5 text-sm font-medium transition-colors',
              compact ? 'px-2' : 'px-2.5',
              isItemActive(child)
                ? 'bg-sidebar-accent font-semibold text-foreground'
                : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
            )
          "
          @click="emit('toggle', child.id)"
        >
          <span class="flex-1 truncate text-left">{{ child.label }}</span>
          <ChevronRight
            :class="
              cn(
                'size-3.5 shrink-0 transition-transform duration-200',
                isOpen(child.id) && 'rotate-90',
              )
            "
            aria-hidden="true"
          />
        </button>
        <div
          :inert="!isOpen(child.id)"
          :class="
            cn(
              'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
              isOpen(child.id)
                ? 'grid-rows-[1fr] opacity-100'
                : 'pointer-events-none grid-rows-[0fr] opacity-0',
            )
          "
        >
          <div class="min-h-0 overflow-hidden">
            <div
              class="relative mt-1 ml-3 pl-3 before:pointer-events-none before:absolute before:left-0 before:top-2 before:bottom-2 before:w-px before:bg-sidebar-border before:content-['']"
            >
              <SidebarSubMenu
                :items="child.children"
                :open-groups="openGroups"
                :is-href-active="isHrefActive"
                :is-item-active="isItemActive"
                :show-active-indicator="showActiveIndicator"
                :compact="compact"
                @toggle="emit('toggle', $event)"
                @navigate="(item, event) => emit('navigate', item, event)"
              >
                <template #nav-link="slotProps">
                  <slot name="nav-link" v-bind="slotProps" />
                </template>
              </SidebarSubMenu>
            </div>
          </div>
        </div>
      </template>
      <template v-else>
        <span
          v-if="showActiveIndicator && isHrefActive(child.href)"
          class="absolute -left-[12.5px] top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-sidebar-primary"
          aria-hidden="true"
        />
        <slot
          name="nav-link"
          :item="child"
          :active="isHrefActive(child.href)"
          :collapsed="false"
          :mobile="compact"
          :submenu="true"
          :link-class="
            getSidebarLinkClass({
              active: isHrefActive(child.href),
              collapsed: false,
              mobile: compact,
              submenu: true,
              disabled: child.disabled,
            })
          "
        >
          <a
            :href="child.disabled ? undefined : child.href"
            :aria-current="isHrefActive(child.href) ? 'page' : undefined"
            :aria-disabled="child.disabled ? 'true' : undefined"
            :target="child.external ? '_blank' : undefined"
            :rel="child.external ? 'noopener noreferrer' : undefined"
            :class="
              getSidebarLinkClass({
                active: isHrefActive(child.href),
                collapsed: false,
                mobile: compact,
                submenu: true,
                disabled: child.disabled,
              })
            "
            @click="emit('navigate', child, $event)"
          >
            {{ child.label }}
          </a>
        </slot>
      </template>
    </li>
  </ul>
</template>
