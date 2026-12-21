<script setup lang="ts">
import { onBeforeUnmount, ref, type Component } from 'vue'
import { ChevronDown, MoreVertical } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '../menu-dropdown'

export interface ActionMenuItem {
  label: string
  icon?: Component
  destructive?: boolean
  disabled?: boolean
  onSelect?: () => void
}

const props = withDefaults(
  defineProps<{
    variant?: 'outline' | 'solid' | 'dots'
    label?: string
    items?: ActionMenuItem[]
    align?: 'start' | 'center' | 'end'
    sideOffset?: number
    openOnHover?: boolean
    ariaLabel?: string
    class?: string
    contentClass?: string
  }>(),
  {
    variant: 'dots',
    items: () => [],
    align: 'end',
    sideOffset: 8,
    openOnHover: false,
  },
)

const open = ref(false)
const openedByHover = ref(false)
let closeTimer: ReturnType<typeof setTimeout> | null = null

function clearCloseTimer() {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
}

function handleMouseEnter() {
  if (!props.openOnHover) return
  clearCloseTimer()
  openedByHover.value = true
  open.value = true
}

function handleMouseLeave() {
  if (!props.openOnHover) return
  clearCloseTimer()
  closeTimer = setTimeout(() => {
    open.value = false
    openedByHover.value = false
  }, 140)
}

onBeforeUnmount(clearCloseTimer)

const resolvedLabel = props.label ?? (props.variant === 'solid' ? 'Actions' : 'More actions')
</script>

<template>
  <DropdownMenu v-model:open="open" :modal="false">
    <DropdownMenuTrigger>
      <slot name="trigger">
        <Button
          v-if="variant === 'outline'"
          variant="outline"
          :class="cn('hover:bg-muted', props.class)"
          @mouseenter="handleMouseEnter"
          @mouseleave="handleMouseLeave"
        >
          {{ resolvedLabel }}
          <ChevronDown
            :class="[
              'h-4 w-4 text-muted-foreground transition-transform duration-200',
              open && 'rotate-180',
            ]"
            aria-hidden="true"
          />
        </Button>

        <Button
          v-else-if="variant === 'solid'"
          :class="props.class"
          @mouseenter="handleMouseEnter"
          @mouseleave="handleMouseLeave"
        >
          {{ resolvedLabel }}
          <ChevronDown
            :class="['h-4 w-4 transition-transform duration-200', open && 'rotate-180']"
            aria-hidden="true"
          />
        </Button>

        <Button
          v-else
          variant="ghost"
          size="icon"
          :class="cn('hover:bg-transparent', props.class)"
          :aria-label="ariaLabel ?? 'More actions'"
          @mouseenter="handleMouseEnter"
          @mouseleave="handleMouseLeave"
        >
          <MoreVertical class="h-4 w-4" aria-hidden="true" />
        </Button>
      </slot>
    </DropdownMenuTrigger>

    <DropdownMenuContent
      :align="align"
      :side-offset="sideOffset"
      :class="contentClass"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
      @close-auto-focus="
        (e: Event) => {
          if (openedByHover) e.preventDefault()
        }
      "
    >
      <slot>
        <DropdownMenuItem
          v-for="item in items"
          :key="item.label"
          :destructive="item.destructive"
          :disabled="item.disabled"
          @select="
            () => {
              open = false
              item.onSelect?.()
            }
          "
        >
          <component :is="item.icon" v-if="item.icon" class="h-4 w-4" aria-hidden="true" />
          {{ item.label }}
        </DropdownMenuItem>
      </slot>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
