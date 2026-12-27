<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { cn } from '@/lib/cn'
import type { SettingsNavItem } from './SettingsLayout.vue'
const props = defineProps<{
  items: SettingsNavItem[]
  activeId: string
  ancestors: ReadonlySet<string>
  expanded: ReadonlySet<string>
  nested?: boolean
}>()
const emit = defineEmits<{ select: [id: string]; toggle: [id: string] }>()
function isOpen(id: string) {
  return props.ancestors.has(id) || props.expanded.has(id)
}
</script>
<template>
  <div v-for="item in items" :key="item.id" class="space-y-1">
    <div class="relative">
      <span
        v-if="nested && activeId === item.id"
        aria-hidden="true"
        class="absolute -left-[12.5px] top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-sidebar-primary"
      />
      <button
        type="button"
        :aria-expanded="item.children?.length ? isOpen(item.id) : undefined"
        :aria-disabled="ancestors.has(item.id) || undefined"
        :aria-current="activeId === item.id ? 'page' : undefined"
        :class="
          cn(
            'group flex w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium transition-colors',
            nested ? 'h-8' : 'h-9',
            !ancestors.has(item.id) && 'cursor-pointer',
            ancestors.has(item.id) || activeId === item.id
              ? 'font-semibold text-foreground hover:bg-sidebar-accent'
              : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
            (ancestors.has(item.id) || (!nested && activeId === item.id)) && 'bg-sidebar-accent',
          )
        "
        @click="
          item.children?.length
            ? !ancestors.has(item.id) && emit('toggle', item.id)
            : emit('select', item.id)
        "
      >
        <component :is="item.icon" v-if="item.icon" class="size-4 shrink-0" aria-hidden="true" />
        <span class="min-w-0 flex-1 truncate leading-tight">{{ item.label }}</span>
        <ChevronRight
          v-if="item.children?.length"
          :class="
            cn(
              'size-3.5 shrink-0 text-muted-foreground transition-transform duration-200',
              isOpen(item.id) && 'rotate-90',
            )
          "
          aria-hidden="true"
        />
      </button>
    </div>
    <div
      v-if="item.children?.length && isOpen(item.id)"
      class="relative ml-4 space-y-1 pl-3 before:pointer-events-none before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-px before:bg-sidebar-border before:content-['']"
    >
      <SettingsMenu
        :items="item.children"
        :active-id="activeId"
        :ancestors="ancestors"
        :expanded="expanded"
        nested
        @select="emit('select', $event)"
        @toggle="emit('toggle', $event)"
      />
    </div>
  </div>
</template>
