<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue'
import { ChevronRight, PanelLeft } from '@lucide/vue'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/cn'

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
const openGroups = ref<Set<string>>(new Set())

function findActiveItem(items: SettingsNavItem[], id: string): SettingsNavItem | undefined {
  for (const item of items) {
    if (item.id === id) return item
    if (item.children?.length) {
      const found = findActiveItem(item.children, id)
      if (found) return found
    }
  }
  return undefined
}

function findAncestorGroupIds(items: SettingsNavItem[], id: string): string[] {
  for (const item of items) {
    if (item.children?.length) {
      if (item.children.some((c) => c.id === id)) return [item.id]
      const nested = findAncestorGroupIds(item.children, id)
      if (nested.length > 0) return [item.id, ...nested]
    }
  }
  return []
}

function hasActiveChild(item: SettingsNavItem): boolean {
  return Boolean(
    item.children?.some((child) => child.id === props.modelValue || hasActiveChild(child)),
  )
}

watch(
  () => [props.modelValue, props.items] as const,
  ([id, items]) => {
    openGroups.value = new Set(findAncestorGroupIds(items, id))
  },
  { immediate: true },
)

const activeItem = computed(() => findActiveItem(props.items, props.modelValue) ?? props.items[0])

function selectItem(id: string) {
  emit('update:modelValue', id)
  mobileOpen.value = false
}

function toggleGroup(id: string) {
  if (openGroups.value.has(id)) {
    const next = new Set(openGroups.value)
    next.delete(id)
    openGroups.value = next
    return
  }
  openGroups.value = new Set([...findAncestorGroupIds(props.items, id), id])
}

function isGroupOpen(id: string): boolean {
  return openGroups.value.has(id)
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
        <div v-for="item in items" :key="item.id" class="space-y-1">
          <!-- Dropdown group -->
          <template v-if="item.children && item.children.length > 0">
            <button
              type="button"
              :aria-expanded="isGroupOpen(item.id)"
              :class="
                cn(
                  'group flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm font-medium transition-colors',
                  hasActiveChild(item)
                    ? 'bg-sidebar-accent font-semibold text-foreground'
                    : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                )
              "
              @click="toggleGroup(item.id)"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <component
                  :is="item.icon"
                  v-if="item.icon"
                  :class="
                    cn(
                      'size-4 shrink-0 transition-colors',
                      hasActiveChild(item)
                        ? 'text-foreground'
                        : 'text-muted-foreground group-hover:text-foreground',
                    )
                  "
                  aria-hidden="true"
                />
                <span class="block truncate leading-tight">{{ item.label }}</span>
              </div>
              <ChevronRight
                :class="
                  cn(
                    'size-3.5 shrink-0 text-muted-foreground transition-transform duration-200',
                    isGroupOpen(item.id) && 'rotate-90',
                  )
                "
                aria-hidden="true"
              />
            </button>

            <div
              v-show="isGroupOpen(item.id)"
              class="relative ml-4 space-y-1 pl-3 before:pointer-events-none before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-px before:bg-sidebar-border before:content-['']"
            >
              <div v-for="child in item.children" :key="child.id" class="relative">
                <span
                  v-if="modelValue === child.id"
                  class="absolute -left-[12.5px] top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-sidebar-primary"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  :aria-current="modelValue === child.id ? 'page' : undefined"
                  :class="
                    cn(
                      'flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm font-medium transition-colors',
                      modelValue === child.id
                        ? 'font-semibold text-foreground hover:bg-sidebar-accent'
                        : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                    )
                  "
                  @click="selectItem(child.id)"
                >
                  <span class="block truncate leading-tight">{{ child.label }}</span>
                </button>
              </div>
            </div>
          </template>

          <!-- Regular item -->
          <button
            v-else
            type="button"
            :aria-current="modelValue === item.id ? 'page' : undefined"
            :class="
              cn(
                'group flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm font-medium transition-colors',
                modelValue === item.id
                  ? 'bg-sidebar-accent font-semibold text-foreground'
                  : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
              )
            "
            @click="selectItem(item.id)"
          >
            <div class="flex min-w-0 items-center gap-2.5">
              <component
                :is="item.icon"
                v-if="item.icon"
                :class="
                  cn(
                    'size-4 shrink-0 transition-colors',
                    modelValue === item.id
                      ? 'text-foreground'
                      : 'text-muted-foreground group-hover:text-foreground',
                  )
                "
                aria-hidden="true"
              />
              <div class="min-w-0 flex-1">
                <span class="block truncate leading-tight">
                  {{ item.label }}
                </span>
              </div>
            </div>
          </button>
        </div>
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
          <div v-for="item in items" :key="item.id" class="space-y-1">
            <!-- Dropdown group -->
            <template v-if="item.children && item.children.length > 0">
              <button
                type="button"
                :aria-expanded="isGroupOpen(item.id)"
                :class="
                  cn(
                    'flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm font-medium transition-colors',
                    hasActiveChild(item)
                      ? 'bg-sidebar-accent font-semibold text-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                  )
                "
                @click="toggleGroup(item.id)"
              >
                <div class="flex min-w-0 items-center gap-2.5">
                  <component
                    :is="item.icon"
                    v-if="item.icon"
                    class="size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span class="block truncate leading-tight">{{ item.label }}</span>
                </div>
                <ChevronRight
                  :class="
                    cn(
                      'size-3.5 shrink-0 text-muted-foreground transition-transform duration-200',
                      isGroupOpen(item.id) && 'rotate-90',
                    )
                  "
                  aria-hidden="true"
                />
              </button>

              <div
                v-show="isGroupOpen(item.id)"
                class="relative ml-4 space-y-1 pl-3 before:pointer-events-none before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-px before:bg-sidebar-border before:content-['']"
              >
                <div v-for="child in item.children" :key="child.id" class="relative">
                  <span
                    v-if="modelValue === child.id"
                    class="absolute -left-[12.5px] top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-sidebar-primary"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    :aria-current="modelValue === child.id ? 'page' : undefined"
                    :class="
                      cn(
                        'flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm font-medium transition-colors',
                        modelValue === child.id
                          ? 'font-semibold text-foreground hover:bg-sidebar-accent'
                          : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                      )
                    "
                    @click="selectItem(child.id)"
                  >
                    <span class="block truncate leading-tight">{{ child.label }}</span>
                  </button>
                </div>
              </div>
            </template>

            <!-- Regular item -->
            <button
              v-else
              type="button"
              :aria-current="modelValue === item.id ? 'page' : undefined"
              :class="
                cn(
                  'flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm font-medium transition-colors',
                  modelValue === item.id
                    ? 'bg-sidebar-accent font-semibold text-foreground'
                    : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                )
              "
              @click="selectItem(item.id)"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <component
                  :is="item.icon"
                  v-if="item.icon"
                  class="size-4 shrink-0"
                  aria-hidden="true"
                />
                <div class="min-w-0 flex-1">
                  <span class="block truncate leading-tight">
                    {{ item.label }}
                  </span>
                </div>
              </div>
            </button>
          </div>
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
