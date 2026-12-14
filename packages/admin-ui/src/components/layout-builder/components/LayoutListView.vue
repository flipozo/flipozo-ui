<script setup lang="ts">
import { MoreVertical, Pencil, Plus, Search, Star, Upload } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  ActionMenu,
} from '@/components/ui/dropdown'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/admin'
import type { BuilderLayout } from '../types'

defineProps<{
  title: string
  singularLabel: string
  layouts: BuilderLayout[]
  searchQuery: string
}>()

const emit = defineEmits<{
  'update:searchQuery': [value: string]
  import: []
  add: []
  edit: [id: string]
  setDefault: [id: string]
  duplicate: [layout: BuilderLayout]
  export: [layout: BuilderLayout]
  delete: [id: string]
}>()
</script>

<template>
  <div class="space-y-5">
    <PageHeader :title="title">
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative w-56">
            <Search
              class="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              :model-value="searchQuery"
              placeholder="Search by name"
              class="h-9 pl-8"
              @update:model-value="emit('update:searchQuery', String($event))"
            />
          </div>
          <Button variant="outline" @click="emit('import')">
            <Upload class="h-4 w-4" aria-hidden="true" />
            Import {{ singularLabel }}
          </Button>
          <Button @click="emit('add')">
            <Plus class="h-4 w-4" aria-hidden="true" />
            Add new {{ singularLabel }}
          </Button>
        </div>
      </template>
    </PageHeader>

    <Card>
      <CardContent class="space-y-3 pt-6">
        <div
          v-for="layout in layouts"
          :key="layout.id"
          class="flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-4 py-3.5 transition-colors hover:bg-muted/30"
        >
          <button
            type="button"
            class="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
            @click="emit('edit', layout.id)"
          >
            <Star
              :class="[
                'h-4 w-4 shrink-0',
                layout.isDefault ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40',
              ]"
              aria-hidden="true"
            />
            <span class="truncate text-sm font-semibold text-title">{{ layout.name }}</span>
          </button>

          <div class="flex items-center gap-2">
            <Button @click="emit('edit', layout.id)">
              <Pencil class="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </Button>
            <ActionMenu
              variant="dots"
              aria-label="More actions"
              :items="[
                { label: 'Set as default', onSelect: () => emit('setDefault', layout.id) },
                { label: 'Duplicate', onSelect: () => emit('duplicate', layout) },
                { label: 'Export JSON', onSelect: () => emit('export', layout) },
                { label: 'Delete', destructive: true, onSelect: () => emit('delete', layout.id) },
              ]"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
