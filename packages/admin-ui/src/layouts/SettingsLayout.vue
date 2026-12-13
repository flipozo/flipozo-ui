<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import { ChevronRight, PanelLeft } from '@lucide/vue'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/cn'

export interface SettingsNavItem {
  id: string
  label: string
  description?: string
  icon?: Component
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

const activeItem = computed(
  () => props.items.find((item) => item.id === props.modelValue) ?? props.items[0],
)

function selectItem(id: string) {
  emit('update:modelValue', id)
  mobileOpen.value = false
}
</script>

<template>
  <div class="flex h-full w-full overflow-hidden">
    <!-- Desktop Secondary Settings Sidebar -->
    <aside
      aria-label="Settings sections"
      class="hidden h-full w-[260px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground select-none md:flex"
    >
      <div class="shrink-0 border-b border-sidebar-border/70 px-4 py-3">
        <div class="flex h-7 items-center gap-2.5 px-1.5 text-foreground">
          <PanelLeft class="h-5 w-5 shrink-0" aria-hidden="true" />
          <h2 class="text-base font-medium">{{ title }}</h2>
        </div>
      </div>

      <nav
        aria-label="Settings"
        class="flex-1 space-y-1.5 overflow-y-auto p-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cfd4dc] [&::-webkit-scrollbar-button]:hidden"
      >
        <button
          v-for="item in items"
          :key="item.id"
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
                  'h-4 w-4 shrink-0 transition-colors',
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
          <ChevronRight
            v-if="modelValue === item.id"
            class="ml-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </button>
      </nav>
    </aside>

    <!-- Mobile Secondary Settings Drawer -->
    <Sheet v-model:open="mobileOpen">
      <SheetContent side="left" class="w-[260px] bg-sidebar p-0 text-sidebar-foreground">
        <SheetTitle class="sr-only">{{ title }}</SheetTitle>
        <SheetDescription class="sr-only">Settings navigation sections</SheetDescription>
        <div class="border-b border-sidebar-border/70 px-4 py-3">
          <div class="flex h-7 items-center gap-2.5 px-1.5 text-foreground">
            <PanelLeft class="h-5 w-5 shrink-0" aria-hidden="true" />
            <span class="text-base font-medium">{{ title }}</span>
          </div>
        </div>
        <nav
          aria-label="Settings"
          class="flex-1 space-y-1.5 overflow-y-auto p-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cfd4dc] [&::-webkit-scrollbar-button]:hidden"
        >
          <button
            v-for="item in items"
            :key="item.id"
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
                class="h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <div class="min-w-0 flex-1">
                <span class="block truncate leading-tight">
                  {{ item.label }}
                </span>
              </div>
            </div>
            <ChevronRight
              v-if="modelValue === item.id"
              class="h-3.5 w-3.5 text-muted-foreground"
              aria-hidden="true"
            />
          </button>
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
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-muted md:hidden cursor-pointer"
            @click="mobileOpen = true"
          >
            <PanelLeft class="h-4 w-4" aria-hidden="true" />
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
