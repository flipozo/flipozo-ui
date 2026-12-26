<script setup lang="ts">
import { Pagination } from '@/components/ui/pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

defineProps<{
  page: number
  totalPages: number
  totalCount: number
  pageSize: number
  pageSizeChoices: number[]
}>()

const emit = defineEmits<{
  'update:page': [page: number]
  'update:pageSize': [pageSize: number]
}>()
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 text-sm text-muted-foreground"
  >
    <div class="flex flex-wrap items-center gap-3">
      <span role="status" aria-atomic="true">Page {{ page }} of {{ totalPages }}</span>

      <Select
        :model-value="String(pageSize)"
        @update:model-value="emit('update:pageSize', Number($event))"
      >
        <SelectTrigger
          aria-label="Rows per page"
          class="h-8 w-auto min-w-[108px] gap-2 whitespace-nowrap rounded-lg border-border bg-[#fafafa] px-2.5 text-sm text-foreground"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent class="rounded-lg p-1">
          <SelectItem
            v-for="size in pageSizeChoices"
            :key="size"
            :value="String(size)"
            class="rounded-md px-2 text-sm"
          >
            {{ size }} / page
          </SelectItem>
        </SelectContent>
      </Select>

      <span>Total {{ totalCount }}</span>
    </div>

    <Pagination
      :page="page"
      :total="totalCount"
      :items-per-page="pageSize"
      @update:page="emit('update:page', $event)"
    />
  </div>
</template>
