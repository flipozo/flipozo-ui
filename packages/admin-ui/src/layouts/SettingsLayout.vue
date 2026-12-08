<script setup lang="ts">
import { cn } from '@/lib/cn'

export interface SettingsNavItem {
  id: string
  label: string
  description?: string
}

defineProps<{
  items: SettingsNavItem[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [id: string]
}>()
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
    <nav aria-label="Settings sections" class="flex flex-row gap-1 overflow-x-auto lg:flex-col">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        :aria-current="modelValue === item.id ? 'page' : undefined"
        :class="
          cn(
            'shrink-0 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer',
            modelValue === item.id
              ? 'bg-accent text-accent-foreground'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )
        "
        @click="emit('update:modelValue', item.id)"
      >
        {{ item.label }}
      </button>
    </nav>

    <div class="min-w-0 space-y-6">
      <slot />
    </div>
  </div>
</template>
