<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowUpDown, Columns3, Search, X } from '@lucide/vue'
import type { DataTableFilter } from '@/types/table'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/cn'

export interface ColumnVisibilityOption {
  id: string
  header: string
  visible: boolean
  hideable?: boolean
  sortable?: boolean
}

const props = withDefaults(
  defineProps<{
    search?: string
    searchPlaceholder?: string
    searchHint?: string
    filters?: DataTableFilter[]
    filterValues?: Record<string, string>
    columns?: ColumnVisibilityOption[]
    showColumnToggle?: boolean
    sortBy?: string
    sortDir?: 'asc' | 'desc'
  }>(),
  {
    search: '',
    searchPlaceholder: 'Search...',
    searchHint: 'Search by id, title, amount, code.',
    filters: () => [],
    filterValues: () => ({}),
    columns: () => [],
    showColumnToggle: true,
  },
)

const emit = defineEmits<{
  'update:search': [value: string]
  'update:filter': [key: string, value: string]
  reset: []
  toggleColumn: [columnId: string]
  sortColumn: [columnId: string]
  setSort: [columnId: string, dir: 'asc' | 'desc']
  clearSort: []
}>()

function onSelectSortColumn(columnId: string) {
  if (!columnId) return
  emit('setSort', columnId, props.sortDir ?? 'asc')
}

function onSelectSortDir(dir: 'asc' | 'desc') {
  const targetCol = props.sortBy || sortableColumns.value[0]?.id
  if (!targetCol) return
  emit('setSort', targetCol, dir)
}

const searchOpen = ref(false)
const searchInput = ref<InstanceType<typeof Input>>()
const searchButton = ref<InstanceType<typeof Button>>()
const visibleCount = computed(() => props.columns.filter((col) => col.visible).length)

async function openSearch() {
  searchOpen.value = true
  await nextTick()
  searchInput.value?.$el.focus()
}

async function closeSearch() {
  searchOpen.value = false
  emit('update:search', '')
  await nextTick()
  searchButton.value?.$el.focus()
}
const advancedOpen = ref(false)

const primaryFilter = computed(() => props.filters[0])
const extraFilters = computed(() => props.filters.slice(1))
const sortableColumns = computed(() => props.columns.filter((c) => c.sortable))
const hideableColumns = computed(() => props.columns.filter((c) => c.hideable !== false))

const hasActiveFilters = computed(
  () =>
    Boolean(props.search?.trim()) ||
    Object.values(props.filterValues || {}).some((v) => Boolean(v)),
)

const ACTIVE_PILL_CLASS =
  'bg-card shadow-[0_1px_3px_0_rgb(0_0_0/0.08),0_1px_2px_-1px_rgb(0_0_0/0.06)]'

const filterTabsRef = ref<HTMLElement | null>(null)
const indicatorReady = ref(false)
const pillStyle = ref<{
  transform: string
  width: string
  height: string
  opacity: string
}>({
  transform: 'translate3d(0px, 0px, 0)',
  width: '0px',
  height: '0px',
  opacity: '0',
})

let rafId: number | null = null
let resizeObserver: ResizeObserver | null = null

function cancelPendingReadyFrame() {
  if (rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function updateIndicator() {
  const container = filterTabsRef.value
  const active =
    primaryFilter.value && container
      ? container.querySelector<HTMLElement>('[aria-pressed="true"]')
      : null

  if (!active) {
    cancelPendingReadyFrame()
    indicatorReady.value = false
    pillStyle.value = { ...pillStyle.value, opacity: '0' }
    return
  }

  pillStyle.value = {
    transform: `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`,
    width: `${active.offsetWidth}px`,
    height: `${active.offsetHeight}px`,
    opacity: '1',
  }

  if (!indicatorReady.value && rafId === null) {
    if (typeof requestAnimationFrame !== 'undefined') {
      rafId = requestAnimationFrame(() => {
        rafId = null
        indicatorReady.value = true
      })
    } else {
      indicatorReady.value = true
    }
  }
}

onMounted(() => {
  updateIndicator()
  if (typeof ResizeObserver !== 'undefined' && filterTabsRef.value) {
    resizeObserver = new ResizeObserver(() => {
      updateIndicator()
    })
    resizeObserver.observe(filterTabsRef.value)
  }
})

onBeforeUnmount(() => {
  cancelPendingReadyFrame()
  resizeObserver?.disconnect()
  resizeObserver = null
})

watch(
  () => [primaryFilter.value, props.filterValues],
  () => {
    void nextTick(updateIndicator)
  },
  { deep: true, flush: 'post' },
)
</script>

<template>
  <div class="w-full px-4 py-3">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div
        ref="filterTabsRef"
        :class="
          cn(
            'relative flex flex-wrap items-center gap-1',
            primaryFilter && 'rounded-lg bg-muted p-1',
          )
        "
      >
        <template v-if="primaryFilter">
          <span
            v-show="indicatorReady"
            aria-hidden="true"
            :class="
              cn(
                'pointer-events-none absolute left-0 top-0 rounded-md',
                ACTIVE_PILL_CLASS,
                indicatorReady &&
                  'transition-[transform,width,height,opacity] duration-200 ease-out motion-reduce:transition-none',
              )
            "
            :style="pillStyle"
          />
          <button
            type="button"
            :class="
              cn(
                'relative z-10 h-6 rounded-md px-2.5 text-xs font-medium leading-none transition-colors cursor-pointer',
                !(filterValues[primaryFilter.key] || '')
                  ? cn('text-foreground', !indicatorReady && ACTIVE_PILL_CLASS)
                  : 'text-muted-foreground hover:text-foreground',
              )
            "
            :aria-pressed="!filterValues[primaryFilter.key]"
            @click="emit('update:filter', primaryFilter.key, '')"
          >
            All
          </button>
          <button
            v-for="opt in primaryFilter.options"
            :key="opt.value"
            type="button"
            :class="
              cn(
                'relative z-10 h-6 rounded-md px-2.5 text-xs font-medium leading-none transition-colors cursor-pointer',
                filterValues[primaryFilter.key] === opt.value
                  ? cn('text-foreground', !indicatorReady && ACTIVE_PILL_CLASS)
                  : 'text-muted-foreground hover:text-foreground',
              )
            "
            :aria-pressed="filterValues[primaryFilter.key] === opt.value"
            @click="emit('update:filter', primaryFilter.key, opt.value)"
          >
            {{ opt.label }}
          </button>
        </template>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <label
          v-if="extraFilters.length"
          class="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-foreground select-none"
        >
          <Switch v-model="advancedOpen" aria-label="Advanced Filter" />
          <span class="hidden sm:inline">Advanced Filter</span>
        </label>

        <slot name="actions" />

        <TooltipProvider :delay-duration="0">
          <div class="flex items-center gap-2">
            <Tooltip v-if="!searchOpen && !search">
              <TooltipTrigger>
                <Button
                  ref="searchButton"
                  variant="outline"
                  size="icon"
                  class="size-9 text-muted-foreground"
                  aria-label="Toggle search"
                  @click="openSearch"
                >
                  <Search class="size-4" aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Search</TooltipContent>
            </Tooltip>

            <Popover v-if="showColumnToggle && hideableColumns.length > 0">
              <Tooltip>
                <TooltipTrigger>
                  <PopoverTrigger>
                    <Button
                      variant="outline"
                      size="icon"
                      class="size-9 text-muted-foreground"
                      aria-label="Toggle columns"
                    >
                      <Columns3 class="size-4" aria-hidden="true" />
                    </Button>
                  </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent>Toggle columns</TooltipContent>
              </Tooltip>
              <PopoverContent align="end" class="w-56 p-4">
                <p class="text-sm font-semibold text-title">Columns</p>
                <div class="mt-3 space-y-2.5">
                  <label
                    v-for="col in hideableColumns"
                    :key="col.id"
                    :for="`toggle-col-${col.id}`"
                    class="flex cursor-pointer items-center gap-2.5 text-sm text-foreground"
                  >
                    <Checkbox
                      :id="`toggle-col-${col.id}`"
                      :model-value="col.visible"
                      :disabled="col.visible && visibleCount === 1"
                      @update:model-value="emit('toggleColumn', col.id)"
                    />
                    <span>{{ col.header }}</span>
                  </label>
                </div>
              </PopoverContent>
            </Popover>

            <Popover v-if="sortableColumns.length > 0">
              <Tooltip>
                <TooltipTrigger>
                  <PopoverTrigger>
                    <Button
                      variant="outline"
                      size="icon"
                      class="size-9 text-muted-foreground"
                      aria-label="Sort rows"
                    >
                      <ArrowUpDown class="size-4" aria-hidden="true" />
                    </Button>
                  </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent>Sort</TooltipContent>
              </Tooltip>
              <PopoverContent align="end" class="w-56 p-4">
                <div class="flex items-center justify-between">
                  <p class="text-sm font-semibold text-title">Sort By</p>
                  <button
                    v-if="sortBy"
                    type="button"
                    class="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground"
                    @click="emit('clearSort')"
                  >
                    Clear sort
                  </button>
                </div>
                <RadioGroup
                  :model-value="sortBy ?? ''"
                  aria-label="Sort by"
                  class="mt-3 gap-2.5"
                  @update:model-value="onSelectSortColumn"
                >
                  <label
                    v-for="col in sortableColumns"
                    :key="col.id"
                    :for="`sort-col-${col.id}`"
                    class="flex cursor-pointer items-center gap-2.5 text-sm text-foreground"
                  >
                    <RadioGroupItem :id="`sort-col-${col.id}`" :value="col.id" />
                    <span>{{ col.header }}</span>
                  </label>
                </RadioGroup>

                <div class="my-3.5 border-t border-border" />

                <div
                  class="inline-flex w-full overflow-hidden rounded-lg border border-border bg-card"
                >
                  <button
                    type="button"
                    :class="
                      cn(
                        'flex-1 cursor-pointer py-1.5 text-xs font-medium transition-colors',
                        (sortDir ?? 'asc') === 'asc'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-card text-foreground hover:bg-muted',
                      )
                    "
                    :aria-pressed="(sortDir ?? 'asc') === 'asc'"
                    @click="onSelectSortDir('asc')"
                  >
                    Ascending
                  </button>
                  <button
                    type="button"
                    :class="
                      cn(
                        'flex-1 cursor-pointer border-l border-border py-1.5 text-xs font-medium transition-colors',
                        sortDir === 'desc'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-card text-foreground hover:bg-muted',
                      )
                    "
                    :aria-pressed="sortDir === 'desc'"
                    @click="onSelectSortDir('desc')"
                  >
                    Descending
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </TooltipProvider>
      </div>
    </div>

    <div
      :inert="!searchOpen && !search"
      :class="
        cn(
          'grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out',
          searchOpen || search
            ? 'mt-3 grid-rows-[1fr] opacity-100'
            : 'mt-0 grid-rows-[0fr] opacity-0 pointer-events-none',
        )
      "
      @keydown.esc="closeSearch"
    >
      <div class="overflow-hidden">
        <div class="flex items-center gap-3 p-0.5">
          <div class="relative flex-1">
            <Search
              class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              ref="searchInput"
              :model-value="search"
              :placeholder="searchPlaceholder"
              aria-label="Search table"
              :tabindex="searchOpen || search ? 0 : -1"
              class="h-9 w-full rounded-lg pl-9 text-sm"
              @update:model-value="emit('update:search', String($event))"
            />
          </div>
          <button
            type="button"
            aria-label="Close search"
            :tabindex="searchOpen || search ? 0 : -1"
            class="shrink-0 px-1 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground cursor-pointer"
            @click="closeSearch"
          >
            Cancel
          </button>
        </div>
        <p v-if="searchHint" class="mt-1.5 px-0.5 text-xs text-muted-foreground">
          {{ searchHint }}
        </p>
      </div>
    </div>

    <div
      v-if="extraFilters.length > 0"
      :inert="!advancedOpen"
      :class="
        cn(
          'grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out',
          advancedOpen
            ? 'mt-3 grid-rows-[1fr] opacity-100'
            : 'mt-0 grid-rows-[0fr] opacity-0 pointer-events-none',
        )
      "
    >
      <div class="overflow-hidden">
        <div class="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <select
            v-for="filter in extraFilters"
            :key="filter.key"
            :aria-label="filter.label"
            :value="filterValues[filter.key] ?? ''"
            :tabindex="advancedOpen ? 0 : -1"
            class="h-8 rounded-lg border border-border bg-card px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            @change="emit('update:filter', filter.key, ($event.target as HTMLSelectElement).value)"
          >
            <option value="">All {{ filter.label }}</option>
            <option v-for="opt in filter.options" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>

          <Button
            v-if="hasActiveFilters"
            variant="ghost"
            size="sm"
            :tabindex="advancedOpen ? 0 : -1"
            class="h-8 px-2 text-xs text-muted-foreground"
            @click="emit('reset')"
          >
            <X class="size-3.5" aria-hidden="true" />
            Reset filters
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
