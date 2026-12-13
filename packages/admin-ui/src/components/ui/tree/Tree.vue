<script setup lang="ts">
import { TreeItem, TreeRoot } from 'reka-ui'
import { ChevronRight, FileText, Folder } from '@lucide/vue'
import { cn } from '@/lib/cn'

export interface TreeNode {
  id: string
  title: string
  children?: TreeNode[]
}

const props = defineProps<{
  items: TreeNode[]
  modelValue?: TreeNode | TreeNode[]
  multiple?: boolean
  class?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()
</script>

<template>
  <TreeRoot
    v-slot="{ flattenItems }"
    :items="items"
    :model-value="modelValue"
    :get-key="(item) => item.id"
    :multiple="multiple"
    :class="cn('w-full rounded-lg border border-border bg-card p-2 text-sm', props.class)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-slot="{ isExpanded }"
      v-bind="item.bind"
      :style="{ paddingLeft: `${item.level * 16 + 8}px` }"
      class="flex cursor-pointer select-none items-center gap-2 rounded-md py-1.5 pr-2 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[selected]:bg-accent data-[selected]:text-accent-foreground"
    >
      <ChevronRight
        v-if="item.hasChildren"
        :class="
          cn(
            'h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform',
            isExpanded && 'rotate-90',
          )
        "
        aria-hidden="true"
      />
      <span v-else class="w-3.5 shrink-0" />
      <Folder
        v-if="item.hasChildren"
        class="h-4 w-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <FileText v-else class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span class="truncate">{{ item.value.title }}</span>
    </TreeItem>
  </TreeRoot>
</template>
