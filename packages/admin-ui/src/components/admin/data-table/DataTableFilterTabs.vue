<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { DataTableFilter } from '@/types/table'
import { cn } from '@/lib/cn'
const props = defineProps<{ filter?: DataTableFilter; filterValues: Record<string, string> }>()
const emit = defineEmits<{ 'update:filter': [key: string, value: string] }>()
const primaryFilter = computed(() => props.filter)
const ACTIVE_PILL_CLASS =
  'bg-card shadow-[0_1px_3px_0_rgb(0_0_0/0.08),0_1px_2px_-1px_rgb(0_0_0/0.06)]'

const filterTabsRef = ref<HTMLElement | null>(null)
const indicatorReady = ref(false)
const pillStyle = ref<{
  transform: string
  width: string
  height: string
  opacity: string
}>({
  transform: 'translate3d(0px, 0px, 0)',
  width: '0px',
  height: '0px',
  opacity: '0',
})

let rafId: number | null = null
let resizeObserver: ResizeObserver | null = null

function cancelPendingReadyFrame() {
  if (rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function updateIndicator() {
  const container = filterTabsRef.value
  const active =
    primaryFilter.value && container
      ? container.querySelector<HTMLElement>('[aria-pressed="true"]')
      : null

  if (!active) {
    cancelPendingReadyFrame()
    indicatorReady.value = false
    pillStyle.value = { ...pillStyle.value, opacity: '0' }
    return
  }

  pillStyle.value = {
    transform: `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`,
    width: `${active.offsetWidth}px`,
    height: `${active.offsetHeight}px`,
    opacity: '1',
  }

  if (!indicatorReady.value && rafId === null) {
    if (typeof requestAnimationFrame !== 'undefined') {
      rafId = requestAnimationFrame(() => {
        rafId = null
        indicatorReady.value = true
      })
    } else {
      indicatorReady.value = true
    }
  }
}

onMounted(() => {
  updateIndicator()
  if (typeof ResizeObserver !== 'undefined' && filterTabsRef.value) {
    resizeObserver = new ResizeObserver(() => {
      updateIndicator()
    })
    resizeObserver.observe(filterTabsRef.value)
  }
})

onBeforeUnmount(() => {
  cancelPendingReadyFrame()
  resizeObserver?.disconnect()
  resizeObserver = null
})

watch(
  () => [primaryFilter.value, props.filterValues],
  () => {
    void nextTick(updateIndicator)
  },
  { deep: true, flush: 'post' },
)
</script>
<template>
  <div
    ref="filterTabsRef"
    :class="
      cn('relative flex flex-wrap items-center gap-1', primaryFilter && 'rounded-lg bg-muted p-1')
    "
  >
    <template v-if="primaryFilter">
      <span
        v-show="indicatorReady"
        aria-hidden="true"
        :class="
          cn(
            'pointer-events-none absolute left-0 top-0 rounded-md',
            ACTIVE_PILL_CLASS,
            indicatorReady &&
              'transition-[transform,width,height,opacity] duration-200 ease-out motion-reduce:transition-none',
          )
        "
        :style="pillStyle"
      />
      <button
        type="button"
        :class="
          cn(
            'relative z-10 h-6 rounded-md px-2.5 text-xs font-medium leading-none transition-colors cursor-pointer',
            !(filterValues[primaryFilter.key] || '')
              ? cn('text-foreground', !indicatorReady && ACTIVE_PILL_CLASS)
              : 'text-muted-foreground hover:text-foreground',
          )
        "
        :aria-pressed="!filterValues[primaryFilter.key]"
        @click="emit('update:filter', primaryFilter.key, '')"
      >
        All
      </button>
      <button
        v-for="opt in primaryFilter.options"
        :key="opt.value"
        type="button"
        :class="
          cn(
            'relative z-10 h-6 rounded-md px-2.5 text-xs font-medium leading-none transition-colors cursor-pointer',
            filterValues[primaryFilter.key] === opt.value
              ? cn('text-foreground', !indicatorReady && ACTIVE_PILL_CLASS)
              : 'text-muted-foreground hover:text-foreground',
          )
        "
        :aria-pressed="filterValues[primaryFilter.key] === opt.value"
        @click="emit('update:filter', primaryFilter.key, opt.value)"
      >
        {{ opt.label }}
      </button>
    </template>
  </div>
</template>
