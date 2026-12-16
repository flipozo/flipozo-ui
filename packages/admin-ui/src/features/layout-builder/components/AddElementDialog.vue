<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Search } from '@lucide/vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import type { ElementDefinition } from '../types'

const props = defineProps<{
  open: boolean
  catalog: ElementDefinition[]
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  select: [type: string]
}>()

const query = ref('')

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) query.value = ''
  },
)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.catalog
  return props.catalog.filter(
    (e) => e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q),
  )
})
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-3xl">
      <DialogHeader>
        <DialogTitle>Add element to this section</DialogTitle>
      </DialogHeader>
      <div class="relative">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input v-model="query" placeholder="Start typing to find elements..." class="pl-9" />
      </div>
      <div class="grid max-h-[380px] gap-2.5 overflow-y-auto pt-1 sm:grid-cols-2 lg:grid-cols-3">
        <button
          v-for="item in filtered"
          :key="item.type"
          type="button"
          class="flex items-start gap-3 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-primary/50 hover:bg-muted/40 cursor-pointer"
          @click="emit('select', item.type)"
        >
          <component
            :is="item.icon"
            class="mt-0.5 h-5 w-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-title">{{ item.title }}</p>
            <p class="truncate text-xs text-muted-foreground">{{ item.description }}</p>
          </div>
        </button>
      </div>
    </DialogContent>
  </Dialog>
</template>
