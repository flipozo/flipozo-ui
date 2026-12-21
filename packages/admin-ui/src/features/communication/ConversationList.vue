<script setup lang="ts">
import { computed, ref } from 'vue'
import { Bot, Search } from '@lucide/vue'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/cn'
import type { ChatConversation } from './types'

export type ConversationItem = ChatConversation

export interface ConversationFilterOption {
  id: string
  label: string
}

const props = withDefaults(
  defineProps<{
    items: ChatConversation[]
    modelValue?: string | number | null
    searchable?: boolean
    filters?: ConversationFilterOption[]
    activeFilter?: string
    emptyText?: string
    class?: string
  }>(),
  {
    modelValue: null,
    searchable: true,
    filters: () => [],
    activeFilter: 'all',
    emptyText: 'No conversations found.',
  },
)

const emit = defineEmits<{
  'update:modelValue': [id: string | number]
  search: [query: string]
  filter: [status: string]
}>()

const query = ref('')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return props.items.filter((item) => {
    if (
      props.activeFilter &&
      props.activeFilter !== 'all' &&
      item.status &&
      item.status !== props.activeFilter
    ) {
      return false
    }
    if (!q) return true
    const hay =
      `${item.name} ${item.handle ?? ''} ${item.lastMessage} ${item.channel ?? ''}`.toLowerCase()
    return hay.includes(q)
  })
})

function onSearchInput(val: string) {
  query.value = val
  emit('search', val)
}
</script>

<template>
  <div :class="cn('flex flex-col rounded-lg border border-border bg-card', props.class)">
    <div v-if="searchable || filters.length > 0" class="space-y-2.5 border-b border-border p-3">
      <div v-if="searchable" class="relative">
        <Search
          class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          :model-value="query"
          aria-label="Search conversations"
          placeholder="Search conversations..."
          class="pl-9"
          @update:model-value="onSearchInput"
        />
      </div>

      <div
        v-if="filters.length > 0"
        class="flex flex-wrap items-center gap-1"
        role="tablist"
        aria-label="Filter conversations"
      >
        <button
          v-for="tab in filters"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeFilter === tab.id"
          class="cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
          :class="
            activeFilter === tab.id
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:text-foreground'
          "
          @click="emit('filter', tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div v-if="filtered.length === 0" class="px-4 py-8 text-center text-sm text-muted-foreground">
      {{ emptyText }}
    </div>

    <ul v-else class="flex-1 divide-y divide-border overflow-y-auto">
      <li v-for="item in filtered" :key="item.id">
        <button
          type="button"
          :aria-current="modelValue === item.id ? 'true' : undefined"
          :class="
            cn(
              'flex w-full cursor-pointer items-center gap-3 px-3.5 py-3 text-left transition-colors',
              modelValue === item.id ? 'bg-muted/70' : 'hover:bg-muted/40',
            )
          "
          @click="emit('update:modelValue', item.id)"
        >
          <div class="relative shrink-0">
            <Avatar :src="item.avatarUrl" :name="item.name" size="md" />
            <span
              v-if="item.online"
              class="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-success"
              aria-label="Online"
            />
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <div class="flex min-w-0 items-center gap-1.5">
                <p class="truncate text-sm font-medium text-foreground">{{ item.name }}</p>
                <span v-if="item.handle" class="truncate text-xs text-muted-foreground">
                  {{ item.handle }}
                </span>
              </div>
              <span class="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                {{ item.lastMessageAt ?? item.timestamp }}
              </span>
            </div>

            <div class="mt-0.5 flex items-center justify-between gap-2">
              <p class="truncate text-xs text-muted-foreground">{{ item.lastMessage }}</p>
              <div class="flex shrink-0 items-center gap-1">
                <Bot
                  v-if="item.isAutomated"
                  class="h-3 w-3 text-muted-foreground"
                  aria-label="Automated"
                />
                <Badge v-if="item.channel" variant="outline" class="px-1.5 py-0 text-[10px]">
                  {{ item.channel }}
                </Badge>
                <Badge
                  v-if="item.unreadCount && item.unreadCount > 0"
                  variant="default"
                  class="px-1.5 py-0 text-[10px] tabular-nums"
                >
                  {{ item.unreadCount }}
                </Badge>
              </div>
            </div>
          </div>
        </button>
      </li>
    </ul>
  </div>
</template>
