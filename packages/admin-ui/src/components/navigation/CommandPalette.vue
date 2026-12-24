<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CornerDownLeft, Search } from '@lucide/vue'
import type { CommandAction, NavItem } from '@/types/navigation'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    open?: boolean
    navigation?: NavItem[]
    actions?: CommandAction[]
    placeholder?: string
  }>(),
  {
    open: false,
    navigation: () => [],
    actions: () => [],
    placeholder: 'Type a command or search...',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  navigate: [href: string]
}>()

const query = ref('')
const activeIndex = ref(0)

function flattenNav(items: NavItem[], prefix = ''): CommandAction[] {
  const result: CommandAction[] = []
  for (const item of items) {
    if (item.visible === false || item.disabled) continue
    const label = prefix ? `${prefix} / ${item.label}` : item.label
    if (item.href) {
      result.push({
        id: `nav-${item.id}`,
        label,
        group: 'Navigation',
        icon: item.icon,
        href: item.href,
      })
    }
    if (item.children?.length) {
      result.push(...flattenNav(item.children, label))
    }
  }
  return result
}

const allItems = computed<CommandAction[]>(() => [
  ...flattenNav(props.navigation),
  ...props.actions.filter((a) => !a.disabled),
])

const filteredItems = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return allItems.value
  return allItems.value.filter(
    (item) =>
      item.label.toLowerCase().includes(q) || (item.group && item.group.toLowerCase().includes(q)),
  )
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      query.value = ''
      activeIndex.value = 0
    }
  },
)

watch(filteredItems, () => {
  activeIndex.value = 0
})

function selectItem(item: CommandAction | undefined) {
  if (!item || item.disabled) return
  emit('update:open', false)
  if (item.onSelect) {
    item.onSelect()
  } else if (item.href) {
    emit('navigate', item.href)
  }
}

const listboxRef = ref<HTMLElement | null>(null)

function scrollActiveOptionIntoView() {
  const el = listboxRef.value?.querySelector(
    `[data-option-index="${activeIndex.value}"]`,
  ) as HTMLElement | null
  el?.scrollIntoView({ block: 'nearest' })
}

function onInputKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (filteredItems.value.length > 0) {
      activeIndex.value = (activeIndex.value + 1) % filteredItems.value.length
      scrollActiveOptionIntoView()
    }
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (filteredItems.value.length > 0) {
      activeIndex.value =
        (activeIndex.value - 1 + filteredItems.value.length) % filteredItems.value.length
      scrollActiveOptionIntoView()
    }
  } else if (event.key === 'Enter') {
    event.preventDefault()
    selectItem(filteredItems.value[activeIndex.value])
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function onGlobalKeydown(event: KeyboardEvent) {
  if (
    event.key === '/' &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !props.open &&
    !isEditableTarget(event.target)
  ) {
    event.preventDefault()
    emit('update:open', true)
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onGlobalKeydown)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onGlobalKeydown)
  }
})
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-lg gap-0 overflow-hidden p-0" :show-close="false">
      <DialogTitle class="sr-only">Command palette</DialogTitle>
      <DialogDescription class="sr-only">
        Search navigation pages and available actions.
      </DialogDescription>

      <div class="flex items-center border-b border-border px-3">
        <Search class="mr-2 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          v-model="query"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          :aria-expanded="open"
          aria-controls="command-palette-listbox"
          :aria-activedescendant="
            filteredItems[activeIndex]
              ? `command-option-${filteredItems[activeIndex]!.id}`
              : undefined
          "
          :placeholder="placeholder"
          aria-label="Search commands"
          class="h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          @keydown="onInputKeydown"
        />
        <kbd
          class="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block"
        >
          ESC
        </kbd>
      </div>

      <div
        id="command-palette-listbox"
        ref="listboxRef"
        role="listbox"
        aria-label="Command results"
        class="max-h-72 overflow-y-auto p-1.5"
      >
        <p
          v-if="filteredItems.length === 0"
          class="px-3 py-6 text-center text-sm text-muted-foreground"
        >
          No matching commands found.
        </p>

        <button
          v-for="(item, index) in filteredItems"
          :id="`command-option-${item.id}`"
          :key="item.id"
          :data-option-index="index"
          type="button"
          role="option"
          :aria-selected="index === activeIndex"
          :class="
            cn(
              'flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer',
              index === activeIndex
                ? 'bg-accent text-accent-foreground'
                : 'text-foreground hover:bg-muted',
            )
          "
          @mouseenter="activeIndex = index"
          @click="selectItem(item)"
        >
          <span class="flex items-center gap-2.5 truncate">
            <component
              :is="item.icon"
              v-if="item.icon"
              class="h-4 w-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span class="truncate">{{ item.label }}</span>
          </span>
          <span class="ml-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span v-if="item.group">{{ item.group }}</span>
            <kbd
              v-if="item.shortcut"
              class="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px]"
            >
              {{ item.shortcut }}
            </kbd>
            <CornerDownLeft
              v-else-if="index === activeIndex"
              class="h-3.5 w-3.5"
              aria-hidden="true"
            />
          </span>
        </button>
      </div>
    </DialogContent>
  </Dialog>
</template>
