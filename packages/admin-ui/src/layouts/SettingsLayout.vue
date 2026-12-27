<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue'
import { PanelLeft } from '@lucide/vue'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import SettingsMenu from './SettingsMenu.vue'

export interface SettingsNavItem {
  id: string
  label: string
  description?: string
  icon?: Component
  children?: SettingsNavItem[]
}

const props = withDefaults(
  defineProps<{
    title?: string
    items: SettingsNavItem[]
    modelValue: string
  }>(),
  {
    title: 'Settings',
  },
)

const emit = defineEmits<{
  'update:modelValue': [id: string]
}>()

const mobileOpen = ref(false)
const expanded = ref(new Set<string>())

function findPath(items: SettingsNavItem[], id: string): SettingsNavItem[] {
  for (const item of items) {
    if (item.id === id) return [item]
    if (!item.children?.length) continue
    const nested = findPath(item.children, id)
    if (nested.length) return [item, ...nested]
  }
  return []
}
const activePath = computed(() => findPath(props.items, props.modelValue))
const activeItem = computed(() => activePath.value.at(-1) ?? props.items[0])
const ancestors = computed(
  () => new Set(activePath.value.filter((item) => item.children?.length).map((item) => item.id)),
)
watch(
  () => props.modelValue,
  () => expanded.value.clear(),
)

function selectItem(id: string) {
  emit('update:modelValue', id)
  mobileOpen.value = false
}

function toggleGroup(id: string) {
  if (expanded.value.has(id)) expanded.value.delete(id)
  else expanded.value.add(id)
}
</script>

<template>
  <div class="flex size-full overflow-hidden">
    <!-- Desktop Secondary Settings Sidebar -->
    <aside
      aria-label="Settings sections"
      class="hidden h-full w-[260px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground select-none md:flex"
    >
      <div class="shrink-0 border-b border-sidebar-border/70 px-4 py-3">
        <div class="flex h-7 items-center gap-2.5 px-1.5 text-foreground">
          <PanelLeft class="size-5 shrink-0" aria-hidden="true" />
          <h2 class="text-base font-medium">{{ title }}</h2>
        </div>
      </div>

      <nav
        aria-label="Settings"
        class="flex-1 space-y-1.5 overflow-y-auto p-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cfd4dc] [&::-webkit-scrollbar-button]:hidden"
      >
        <SettingsMenu
          :items="items"
          :active-id="modelValue"
          :ancestors="ancestors"
          :expanded="expanded"
          @toggle="toggleGroup"
          @select="selectItem"
        />
      </nav>
    </aside>

    <!-- Mobile Secondary Settings Drawer -->
    <Sheet v-model:open="mobileOpen">
      <SheetContent side="left" class="w-[260px] bg-sidebar p-0 text-sidebar-foreground">
        <SheetTitle class="sr-only">{{ title }}</SheetTitle>
        <SheetDescription class="sr-only">Settings navigation sections</SheetDescription>
        <div class="border-b border-sidebar-border/70 px-4 py-3">
          <div class="flex h-7 items-center gap-2.5 px-1.5 text-foreground">
            <PanelLeft class="size-5 shrink-0" aria-hidden="true" />
            <span class="text-base font-medium">{{ title }}</span>
          </div>
        </div>
        <nav
          aria-label="Settings"
          class="flex-1 space-y-1.5 overflow-y-auto p-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cfd4dc] [&::-webkit-scrollbar-button]:hidden"
        >
          <SettingsMenu
            :items="items"
            :active-id="modelValue"
            :ancestors="ancestors"
            :expanded="expanded"
            @toggle="toggleGroup"
            @select="selectItem"
          />
        </nav>
      </SheetContent>
    </Sheet>

    <!-- Right Workspace with Sub-header Topbar -->
    <div class="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-background">
      <div
        class="flex min-h-[53px] shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 py-2 sm:px-6"
      >
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Open settings menu"
            class="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-muted md:hidden cursor-pointer"
            @click="mobileOpen = true"
          >
            <PanelLeft class="size-4" aria-hidden="true" />
          </button>
          <div class="min-w-0">
            <h1 class="truncate text-sm font-semibold text-title">
              {{ activeItem?.label || title }}
            </h1>
          </div>
        </div>

        <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
          <slot name="actions" />
        </div>
      </div>

      <div class="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 [scrollbar-gutter:stable]">
        <div class="mx-auto w-full max-w-4xl space-y-6">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>
