<script setup lang="ts">
import { computed, useId } from 'vue'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { ColumnVisibilityOption } from './DataTableToolbar.vue'
import { Columns3 } from '@lucide/vue'
import { Checkbox } from '@/components/ui/checkbox'
const props = defineProps<{ columns: ColumnVisibilityOption[] }>()
const emit = defineEmits<{ toggleColumn: [columnId: string] }>()
const toolbarId = useId()
const visibleCount = computed(() => props.columns.filter((col) => col.visible).length)

const hideableColumns = computed(() => props.columns.filter((c) => c.hideable !== false))
</script>
<template>
  <Popover v-if="hideableColumns.length > 0">
    <TooltipProvider :delay-duration="0"
      ><Tooltip>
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
      </Tooltip></TooltipProvider
    >
    <PopoverContent align="end" class="w-56 p-4">
      <p class="text-sm font-semibold text-title">Columns</p>
      <div class="mt-3 space-y-2.5">
        <label
          v-for="col in hideableColumns"
          :key="col.id"
          :for="`${toolbarId}-toggle-col-${col.id}`"
          class="flex cursor-pointer items-center gap-2.5 text-sm text-foreground"
        >
          <Checkbox
            :id="`${toolbarId}-toggle-col-${col.id}`"
            :model-value="col.visible"
            :disabled="col.visible && visibleCount === 1"
            @update:model-value="emit('toggleColumn', col.id)"
          />
          <span>{{ col.header }}</span>
        </label>
      </div>
    </PopoverContent>
  </Popover>
</template>
