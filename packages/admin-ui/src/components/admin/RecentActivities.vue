<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue'
import { Layers } from '@lucide/vue'
import { cn } from '@/lib/cn'

export interface RecentActivityItem {
  id: string
  title: string
  timestamp: string
  description?: string
  actor?: string
  period?: 'today' | 'yesterday' | 'week'
  icon?: Component
}

export interface RecentActivityFilter {
  id: string
  label: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    items: RecentActivityItem[]
    filters?: RecentActivityFilter[]
    modelValue?: string
  }>(),
  {
    title: 'Recent Activities',
    filters: () => [
      { id: 'all', label: 'All' },
      { id: 'today', label: 'Today' },
      { id: 'yesterday', label: 'Yesterday' },
      { id: 'week', label: 'This Week' },
    ],
    modelValue: 'all',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const activeFilter = ref(props.modelValue)

watch(
  () => props.modelValue,
  (val) => {
    activeFilter.value = val
  },
)

function selectFilter(id: string) {
  activeFilter.value = id
  emit('update:modelValue', id)
}

const filteredItems = computed(() => {
  if (activeFilter.value === 'all') return props.items
  if (activeFilter.value === 'today') {
    return props.items.filter((item) => item.period === 'today')
  }
  if (activeFilter.value === 'yesterday') {
    return props.items.filter((item) => item.period === 'yesterday')
  }
  if (activeFilter.value === 'week') {
    return props.items.filter(
      (item) => item.period === 'today' || item.period === 'yesterday' || item.period === 'week',
    )
  }
  return props.items.filter((item) => item.period === activeFilter.value)
})
</script>

<template>
  <div>
    <h3 class="text-[15px] font-semibold text-title">{{ title }}</h3>
    <p class="mt-0.5 text-xs text-muted-foreground">
      {{ subtitle ?? `${filteredItems.length} new activities` }}
    </p>

    <div v-if="filters.length > 0" class="mt-3 flex flex-wrap items-center gap-1" role="tablist">
      <button
        v-for="filter in filters"
        :key="filter.id"
        type="button"
        role="tab"
        :aria-selected="activeFilter === filter.id"
        :class="
          cn(
            'cursor-pointer rounded-[6px] px-2.5 py-1 text-xs transition-colors',
            activeFilter === filter.id
              ? 'bg-muted font-medium text-title'
              : 'text-muted-foreground hover:text-foreground',
          )
        "
        @click="selectFilter(filter.id)"
      >
        {{ filter.label }}
      </button>
    </div>

    <div v-if="filteredItems.length === 0" class="mt-5 text-xs text-muted-foreground">
      No activities for this period.
    </div>

    <ul v-else class="mt-4">
      <li
        v-for="(item, index) in filteredItems"
        :key="item.id"
        class="relative flex gap-3 pb-5 last:pb-0"
      >
        <div class="relative flex flex-col items-center">
          <span
            class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-[#5c6cf0]"
            aria-hidden="true"
          >
            <component :is="item.icon ?? Layers" class="h-3.5 w-3.5" />
          </span>
          <span
            v-if="index < filteredItems.length - 1"
            class="mt-1.5 w-px flex-1 bg-border/80"
            aria-hidden="true"
          />
        </div>

        <div class="min-w-0 flex-1 pt-0.5">
          <p class="text-[13px] font-medium leading-snug text-title">
            {{ item.title }}
          </p>
          <p class="mt-0.5 text-[11px] text-muted-foreground">
            {{ item.timestamp }}
          </p>
          <p v-if="item.description" class="mt-1.5 text-xs leading-relaxed text-foreground/85">
            {{ item.description }}
          </p>
          <p v-if="item.actor" class="mt-1.5 text-[11px] text-muted-foreground">
            {{ item.actor }}
          </p>
        </div>
      </li>
    </ul>
  </div>
</template>
