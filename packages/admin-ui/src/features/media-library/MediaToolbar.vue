<script setup lang="ts">
import { LayoutGrid, List, Search } from '@lucide/vue'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { MediaKind, MediaViewMode } from './types'

withDefaults(
  defineProps<{
    folderLabels?: ReadonlyMap<string, string>
    allFolders?: string
    kind: MediaKind | 'all'
    search: string
    folder: string
    viewMode: MediaViewMode
    folders: string[]
    counts: Record<MediaKind | 'all', number>
    searchPlaceholder?: string
  }>(),
  {
    allFolders: 'all',
    searchPlaceholder: 'Search files...',
  },
)

const emit = defineEmits<{
  'update:kind': [value: MediaKind | 'all']
  'update:search': [value: string]
  'update:folder': [value: string]
  'update:viewMode': [value: MediaViewMode]
}>()

const tabs: ReadonlyArray<{ id: MediaKind | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'image', label: 'Images' },
  { id: 'video', label: 'Videos' },
  { id: 'document', label: 'Documents' },
  { id: 'audio', label: 'Audio' },
]
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by media type">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        :aria-pressed="kind === tab.id"
        class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
        :class="
          kind === tab.id
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground hover:text-foreground'
        "
        @click="emit('update:kind', tab.id)"
      >
        <span>{{ tab.label }}</span>
        <span class="text-xs opacity-80 tabular-nums">{{ counts[tab.id] ?? 0 }}</span>
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <div class="relative w-56">
        <Search
          class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          :model-value="search"
          aria-label="Search media assets"
          :placeholder="searchPlaceholder"
          class="pl-9"
          @update:model-value="emit('update:search', String($event))"
        />
      </div>

      <div class="w-40">
        <Select :model-value="folder" @update:model-value="emit('update:folder', String($event))">
          <SelectTrigger aria-label="Filter by folder">
            <SelectValue placeholder="All folders" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in folders" :key="item" :value="item">
              {{ item === allFolders ? 'All Folders' : (folderLabels?.get(item) ?? item) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <slot name="actions" />

      <div class="flex items-center rounded-lg border border-border bg-card p-0.5">
        <button
          type="button"
          aria-label="Grid view"
          :aria-pressed="viewMode === 'grid'"
          class="inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors"
          :class="
            viewMode === 'grid'
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          "
          @click="emit('update:viewMode', 'grid')"
        >
          <LayoutGrid class="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="List view"
          :aria-pressed="viewMode === 'list'"
          class="inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors"
          :class="
            viewMode === 'list'
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          "
          @click="emit('update:viewMode', 'list')"
        >
          <List class="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>
