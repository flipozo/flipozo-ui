<script setup lang="ts">
import {
  PaginationEllipsis,
  PaginationList,
  PaginationListItem,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from 'reka-ui'
import { ChevronLeft, ChevronRight, MoreHorizontal } from '@lucide/vue'
import { cn } from '@/lib/cn'

export interface PaginationProps {
  page: number
  total: number
  itemsPerPage: number
  siblingCount?: number
  class?: string
}

const props = withDefaults(defineProps<PaginationProps>(), {
  siblingCount: 1,
})

const emit = defineEmits<{
  'update:page': [page: number]
}>()
</script>

<template>
  <PaginationRoot
    :page="page"
    :total="total"
    :items-per-page="itemsPerPage"
    :sibling-count="siblingCount"
    show-edges
    :class="cn('flex items-center justify-center', props.class)"
    @update:page="emit('update:page', $event)"
  >
    <PaginationList v-slot="{ items }" class="flex items-center gap-1.5">
      <PaginationPrev
        aria-label="Previous page"
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
      >
        <ChevronLeft class="h-4 w-4" aria-hidden="true" />
      </PaginationPrev>

      <template v-for="(item, index) in items" :key="index">
        <PaginationListItem
          v-if="item.type === 'page'"
          :value="item.value"
          class="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-border bg-card px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground cursor-pointer"
        >
          {{ item.value }}
        </PaginationListItem>
        <PaginationEllipsis
          v-else
          class="inline-flex h-8 w-8 items-center justify-center text-muted-foreground"
        >
          <MoreHorizontal class="h-4 w-4" aria-hidden="true" />
        </PaginationEllipsis>
      </template>

      <PaginationNext
        aria-label="Next page"
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
      >
        <ChevronRight class="h-4 w-4" aria-hidden="true" />
      </PaginationNext>
    </PaginationList>
  </PaginationRoot>
</template>
