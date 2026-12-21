<script setup lang="ts">
import { Package } from '@lucide/vue'
import { Avatar } from '@/components/ui/avatar'
import { cn } from '@/lib/cn'

withDefaults(
  defineProps<{
    variant?: 'user' | 'product'
    title: string
    subtitle?: string
    meta?: string
    avatarUrl?: string
    avatarName?: string
    class?: string
  }>(),
  {
    variant: 'user',
  },
)
</script>

<template>
  <div :class="cn('flex items-center gap-3', $props.class)">
    <slot name="media">
      <Avatar
        v-if="variant === 'user'"
        :src="avatarUrl"
        :name="avatarName ?? title"
        class="h-10 w-10"
      />
      <div
        v-else
        class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground"
      >
        <img
          v-if="avatarUrl"
          :src="avatarUrl"
          :alt="avatarName ?? title"
          class="h-full w-full object-cover"
        />
        <Package v-else class="h-5 w-5" aria-hidden="true" />
      </div>
    </slot>

    <div class="min-w-0">
      <div class="flex items-center gap-1.5">
        <slot name="title">
          <span class="truncate font-medium text-foreground">{{ title }}</span>
        </slot>
        <slot v-if="variant === 'user'" name="meta">
          <span v-if="meta" class="shrink-0 text-xs text-muted-foreground">{{ meta }}</span>
        </slot>
      </div>
      <slot name="subtitle">
        <p
          v-if="variant === 'product' && (meta || subtitle)"
          class="truncate text-xs text-muted-foreground"
        >
          {{ meta ?? subtitle }}
        </p>
        <p v-else-if="subtitle" class="truncate text-xs text-muted-foreground">{{ subtitle }}</p>
      </slot>
    </div>
  </div>
</template>
