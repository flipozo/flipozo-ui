<script setup lang="ts">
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
</script>

<template>
  <div class="relative flex min-h-screen flex-col items-center justify-center bg-background p-4 text-foreground">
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
        <h1 v-if="title" class="text-2xl font-semibold text-title">
          {{ title }}
        </h1>
        <p v-if="description" class="text-sm text-muted-foreground">
          {{ description }}
        </p>
      </div>

      <div class="rounded-lg border border-border bg-card p-6 text-card-foreground">
        <slot />
      </div>

      <div v-if="$slots.footer" class="text-center text-xs text-muted-foreground">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
