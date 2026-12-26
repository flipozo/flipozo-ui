<script setup lang="ts">
import { computed, useId } from 'vue'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { ColumnVisibilityOption } from './DataTableToolbar.vue'
import { ArrowUpDown } from '@lucide/vue'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/cn'
const props = defineProps<{
  columns: ColumnVisibilityOption[]
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}>()
const emit = defineEmits<{ setSort: [columnId: string, dir: 'asc' | 'desc']; clearSort: [] }>()
const toolbarId = useId()
const sortableColumns = computed(() => props.columns.filter((c) => c.sortable))
function onSelectSortColumn(columnId: string) {
  if (!columnId) return
  emit('setSort', columnId, props.sortDir ?? 'asc')
}

function onSelectSortDir(dir: 'asc' | 'desc') {
  const targetCol = props.sortBy || sortableColumns.value[0]?.id
  if (!targetCol) return
  emit('setSort', targetCol, dir)
}
</script>
<template>
  <Popover v-if="sortableColumns.length > 0">
    <TooltipProvider :delay-duration="0"
      ><Tooltip>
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
      </Tooltip></TooltipProvider
    >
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
          :for="`${toolbarId}-sort-col-${col.id}`"
          class="flex cursor-pointer items-center gap-2.5 text-sm text-foreground"
        >
          <RadioGroupItem :id="`${toolbarId}-sort-col-${col.id}`" :value="col.id" />
          <span>{{ col.header }}</span>
        </label>
      </RadioGroup>

      <div class="my-3.5 border-t border-border" />

      <div class="inline-flex w-full overflow-hidden rounded-lg border border-border bg-card">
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
</template>
