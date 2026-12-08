<script setup lang="ts">
import {
  PaginationEllipsis,
  PaginationList,
  PaginationListItem,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from 'reka-ui'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-vue-next'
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
    <PaginationList v-slot="{ items }" class="flex items-center gap-1">
      <PaginationPrev
        aria-label="Previous page"
        class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
      >
        <ChevronLeft class="h-4 w-4" aria-hidden="true" />
      </PaginationPrev>

      <template v-for="(item, index) in items" :key="index">
        <PaginationListItem
          v-if="item.type === 'page'"
          :value="item.value"
          class="inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-border bg-card px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground cursor-pointer"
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
        class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
      >
        <ChevronRight class="h-4 w-4" aria-hidden="true" />
      </PaginationNext>
    </PaginationList>
  </PaginationRoot>
</template>
