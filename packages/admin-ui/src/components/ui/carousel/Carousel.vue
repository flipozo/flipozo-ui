<script setup lang="ts">
import {
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselRoot,
  CarouselViewport,
} from 'reka-ui'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    items: unknown[]
    loop?: boolean
    class?: string
  }>(),
  { loop: false },
)
</script>

<template>
  <CarouselRoot
    :loop="loop"
    :class="cn('relative w-full', props.class)"
  >
    <div class="flex items-center gap-2">
      <CarouselPrevious
        aria-label="Previous slide"
        class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
      >
        <ChevronLeft class="h-4 w-4" aria-hidden="true" />
      </CarouselPrevious>

      <CarouselViewport class="flex-1 overflow-hidden rounded-lg border border-border">
        <CarouselContent class="flex">
          <CarouselItem
            v-for="(item, index) in items"
            :key="index"
            class="min-w-full shrink-0 p-4"
          >
            <slot :item="item" :index="index" />
          </CarouselItem>
        </CarouselContent>
      </CarouselViewport>

      <CarouselNext
        aria-label="Next slide"
        class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
      >
        <ChevronRight class="h-4 w-4" aria-hidden="true" />
      </CarouselNext>
    </div>
  </CarouselRoot>
</template>
