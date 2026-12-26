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
  }) => unknown
}>()
import { Badge } from '@/components/ui/badge'
defineProps<{ item: NavItem; active: boolean; collapsed?: boolean; mobile?: boolean }>()
const emit = defineEmits<{ navigate: [item: NavItem, event: MouseEvent] }>()
</script>
<template>
  <Tooltip v-if="collapsed">
    <TooltipTrigger>
      <slot name="nav-link" :item="item" :active="active" :collapsed="true" :mobile="mobile">
        <a
          :aria-label="item.label"
          :href="item.disabled ? undefined : item.href"
          :aria-current="active ? 'page' : undefined"
          :aria-disabled="item.disabled ? 'true' : undefined"
          :target="item.external ? '_blank' : undefined"
          :rel="item.external ? 'noopener noreferrer' : undefined"
          :class="
            cn(
              'flex h-9 w-full items-center justify-center rounded-lg text-sm font-medium transition-colors',
              active
                ? 'bg-sidebar-accent font-semibold text-foreground'
                : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
              item.disabled && 'pointer-events-none opacity-50',
            )
          "
          @click="emit('navigate', item, $event)"
        >
          <component :is="item.icon" v-if="item.icon" class="size-4" aria-hidden="true" />
          <span v-else class="text-xs">{{ item.label.slice(0, 2) }}</span>
        </a>
      </slot>
    </TooltipTrigger>
    <TooltipContent side="right" :side-offset="16">{{ item.label }}</TooltipContent>
  </Tooltip>

  <div v-else>
    <slot name="nav-link" :item="item" :active="active" :collapsed="false" :mobile="mobile">
      <a
        :href="item.disabled ? undefined : item.href"
        :aria-current="active ? 'page' : undefined"
        :aria-disabled="item.disabled ? 'true' : undefined"
        :target="item.external ? '_blank' : undefined"
        :rel="item.external ? 'noopener noreferrer' : undefined"
        :class="
          cn(
            'flex h-9 items-center justify-between gap-2 rounded-lg text-sm font-medium transition-colors',
            mobile ? 'px-2' : 'px-2.5',
            active
              ? 'bg-sidebar-accent font-semibold text-foreground'
              : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
            item.disabled && 'pointer-events-none opacity-50',
          )
        "
        @click="emit('navigate', item, $event)"
      >
        <span class="flex min-w-0 items-center gap-2.5">
          <component :is="item.icon" v-if="item.icon" class="size-4 shrink-0" aria-hidden="true" />
          <span class="truncate">{{ item.label }}</span>
        </span>
        <Badge
          v-if="item.badge !== undefined"
          :variant="active ? 'default' : 'outline'"
          class="px-1.5 py-0 text-[10px]"
        >
          {{ item.badge }}
        </Badge>
      </a>
    </slot>
  </div>
</template>
