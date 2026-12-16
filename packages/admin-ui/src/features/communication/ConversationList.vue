<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search } from '@lucide/vue'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/cn'

export interface ConversationItem {
  id: string
  name: string
  lastMessage: string
  timestamp: string
  unreadCount?: number
  avatarUrl?: string
  online?: boolean
}

const props = withDefaults(
  defineProps<{
    items: ConversationItem[]
    modelValue?: string
    searchable?: boolean
    emptyText?: string
    class?: string
  }>(),
  {
    searchable: true,
    emptyText: 'No conversations found.',
  },
)

const emit = defineEmits<{
  'update:modelValue': [id: string]
}>()

const query = ref('')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.items
  return props.items.filter(
    (item) =>
      item.name.toLowerCase().includes(q) || item.lastMessage.toLowerCase().includes(q),
  )
})
</script>

<template>
  <div :class="cn('flex flex-col rounded-lg border border-border bg-card', props.class)">
    <div v-if="searchable" class="border-b border-border p-3">
      <div class="relative">
        <Search
          class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          v-model="query"
          aria-label="Search conversations"
          placeholder="Search conversations..."
          class="pl-9"
        />
      </div>
    </div>

    <div v-if="filtered.length === 0" class="px-4 py-8 text-center text-sm text-muted-foreground">
      {{ emptyText }}
    </div>

    <ul v-else class="divide-y divide-border">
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
              <p class="truncate text-sm font-medium text-foreground">{{ item.name }}</p>
              <span class="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                {{ item.timestamp }}
              </span>
            </div>
            <div class="mt-0.5 flex items-center justify-between gap-2">
              <p class="truncate text-xs text-muted-foreground">{{ item.lastMessage }}</p>
              <Badge
                v-if="item.unreadCount && item.unreadCount > 0"
                variant="default"
                class="px-1.5 py-0 text-[10px] tabular-nums"
              >
                {{ item.unreadCount }}
              </Badge>
            </div>
          </div>
        </button>
      </li>
    </ul>
  </div>
</template>
