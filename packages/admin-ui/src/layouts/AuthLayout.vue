<script setup lang="ts">
import { Moon, Sun } from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'

withDefaults(
  defineProps<{
    appName?: string
    logoUrl?: string
    title?: string
    description?: string
  }>(),
  {
    appName: 'Admin Console',
  },
)

const theme = useTheme()
</script>

<template>
  <div class="relative flex min-h-screen flex-col items-center justify-center bg-background p-4 text-foreground">
    <button
      type="button"
      :aria-label="
        theme.resolvedTheme.value === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      "
      class="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      @click="theme.toggleTheme"
    >
      <Sun v-if="theme.resolvedTheme.value === 'dark'" class="h-4 w-4" aria-hidden="true" />
      <Moon v-else class="h-4 w-4" aria-hidden="true" />
    </button>

    <div class="w-full max-w-md space-y-6">
      <div class="flex flex-col items-center gap-2 text-center">
        <img
          v-if="logoUrl"
          :src="logoUrl"
          :alt="appName"
          class="h-10 w-10 rounded-lg object-contain"
        />
        <div
          v-else
          class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
        >
          {{ appName.slice(0, 2).toUpperCase() }}
        </div>
        <span class="text-sm font-medium text-muted-foreground">{{ appName }}</span>
        <h1 v-if="title" class="text-2xl font-semibold tracking-tight text-foreground">
          {{ title }}
        </h1>
        <p v-if="description" class="text-sm text-muted-foreground">
          {{ description }}
        </p>
      </div>

      <div class="rounded-lg border border-border bg-card p-6 text-card-foreground shadow-sm">
        <slot />
      </div>

      <div v-if="$slots.footer" class="text-center text-xs text-muted-foreground">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
