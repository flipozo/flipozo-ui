<script setup lang="ts">
import { computed } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import type { BreadcrumbItem } from '@/types/navigation'
import { cn } from '@/lib/cn'

const props = defineProps<{
  items: BreadcrumbItem[]
  class?: string
}>()

const emit = defineEmits<{
  navigate: [href: string, event: MouseEvent]
}>()

const visibleItems = computed(() => props.items ?? [])

function isModifiedClick(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0
}

function handleClick(href: string | undefined, event: MouseEvent) {
  if (!href || isModifiedClick(event)) return
  emit('navigate', href, event)
}
</script>

<template>
  <nav v-if="visibleItems.length > 0" aria-label="Breadcrumb" :class="cn('flex items-center', props.class)">
    <ol class="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
      <li
        v-for="(item, index) in visibleItems"
        :key="`${item.label}-${index}`"
        class="inline-flex items-center gap-1.5"
      >
        <ChevronRight
          v-if="index > 0"
          class="h-3.5 w-3.5 shrink-0 text-muted-foreground/60"
          aria-hidden="true"
        />
        <span
          v-if="index === visibleItems.length - 1 || !item.href"
          :aria-current="index === visibleItems.length - 1 ? 'page' : undefined"
          :class="
            index === visibleItems.length - 1
              ? 'font-medium text-foreground'
              : 'text-muted-foreground'
          "
        >
          {{ item.label }}
        </span>
        <slot v-else name="link" :item="item">
          <a
            :href="item.href"
            class="transition-colors hover:text-foreground"
            @click="handleClick(item.href, $event)"
          >
            {{ item.label }}
          </a>
        </slot>
      </li>
    </ol>
  </nav>
</template>
