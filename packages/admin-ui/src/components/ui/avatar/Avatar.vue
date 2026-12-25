<script setup lang="ts">
import { computed } from 'vue'
import { AvatarFallback, AvatarImage, AvatarRoot } from 'reka-ui'
import { cn } from '@/lib/cn'

export interface AvatarProps {
  src?: string
  alt?: string
  name?: string
  size?: 'sm' | 'md' | 'lg'
  class?: string
}

const props = withDefaults(defineProps<AvatarProps>(), {
  size: 'md',
})

const sizeClasses: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'size-7 text-xs',
  md: 'size-9 text-xs',
  lg: 'size-11 text-sm',
}

const initials = computed(() => {
  const source = props.name || props.alt || '?'
  const parts = source.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase()
})
</script>

<template>
  <AvatarRoot
    :class="
      cn(
        'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-muted font-medium text-muted-foreground',
        sizeClasses[size],
        props.class,
      )
    "
  >
    <AvatarImage
      v-if="src"
      :src="src"
      :alt="alt || name || 'Avatar'"
      class="size-full object-cover"
    />
    <AvatarFallback
      :delay-ms="src ? 300 : 0"
      class="flex size-full items-center justify-center bg-accent text-accent-foreground"
    >
      {{ initials }}
    </AvatarFallback>
  </AvatarRoot>
</template>
