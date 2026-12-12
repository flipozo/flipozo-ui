<script setup lang="ts">
import { Check } from '@lucide/vue'
import { cn } from '@/lib/cn'

export interface GettingStartedItem {
  id: string
  label: string
  completed?: boolean
  href?: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    items: GettingStartedItem[]
    interactive?: boolean
  }>(),
  {
    title: 'Getting Started',
    interactive: true,
  },
)

const emit = defineEmits<{
  (e: 'select', item: GettingStartedItem): void
  (e: 'toggle', id: string): void
}>()

function onItemClick(item: GettingStartedItem) {
  emit('select', item)
  if (props.interactive) {
    emit('toggle', item.id)
  }
}
</script>

<template>
  <div>
    <h3 class="text-[15px] font-semibold text-title">{{ title }}</h3>
    <ul class="mt-4 space-y-3">
      <li v-for="item in items" :key="item.id">
        <component
          :is="item.href ? 'a' : 'button'"
          :href="item.href || undefined"
          :type="item.href ? undefined : 'button'"
          :class="
            cn(
              'group flex w-full items-center gap-3 text-left text-[13px] text-foreground transition-colors hover:text-title',
              (interactive || item.href) ? 'cursor-pointer' : 'cursor-default',
            )
          "
          @click="onItemClick(item)"
        >
          <span
            :class="
              cn(
                'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full transition-colors',
                item.completed
                  ? 'bg-[#252b3b] text-white'
                  : 'border-[1.5px] border-dashed border-[#9aa2b1] group-hover:border-foreground/60',
              )
            "
            aria-hidden="true"
          >
            <Check v-if="item.completed" class="h-3 w-3 stroke-[2.5]" />
          </span>
          <span class="truncate">{{ item.label }}</span>
        </component>
      </li>
    </ul>
  </div>
</template>
