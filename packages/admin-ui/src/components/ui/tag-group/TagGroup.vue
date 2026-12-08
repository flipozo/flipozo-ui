<script setup lang="ts">
import { TagGroupItem, TagGroupItemDelete, TagGroupItemText, TagGroupRoot } from 'reka-ui'
import { X } from '@lucide/vue'
import { cn } from '@/lib/cn'

export interface TagOption {
  id: string
  label: string
}

const props = withDefaults(
  defineProps<{
    items: TagOption[]
    removable?: boolean
    class?: string
  }>(),
  {
    removable: true,
  },
)

const emit = defineEmits<{
  remove: [id: string]
}>()
</script>

<template>
  <TagGroupRoot
    :class="cn('flex flex-wrap items-center gap-1.5', props.class)"
    @remove="emit('remove', String($event))"
  >
    <TagGroupItem
      v-for="item in items"
      :key="item.id"
      :value="item.id"
      class="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
    >
      <TagGroupItemText>{{ item.label }}</TagGroupItemText>
      <TagGroupItemDelete
        v-if="removable"
        :aria-label="`Remove ${item.label}`"
        class="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
      >
        <X class="h-3 w-3" aria-hidden="true" />
      </TagGroupItemDelete>
    </TagGroupItem>
  </TagGroupRoot>
</template>
