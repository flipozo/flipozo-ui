<script setup lang="ts">
import { CheckCircle2, Circle, Loader2, XCircle } from '@lucide/vue'
import { Alert } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import type { InstallerTask } from './types'

defineProps<{
  tasks: InstallerTask[]
  progress?: number
  error?: string | null
}>()
</script>

<template>
  <div class="space-y-4">
    <Alert v-if="error" variant="destructive" title="Installation failed">
      {{ error }}
    </Alert>

    <Progress
      v-if="typeof progress === 'number'"
      :model-value="Math.min(100, Math.max(0, progress))"
      aria-label="Installation tasks"
    />

    <div class="space-y-2">
      <div
        v-for="task in tasks"
        :key="task.id"
        class="rounded-lg border px-3.5 py-2.5"
        :class="
          task.status === 'failed'
            ? 'border-destructive/40 bg-destructive-subtle/30'
            : 'border-border'
        "
      >
        <div class="flex items-center justify-between gap-3">
          <div role="status" aria-atomic="true" class="flex min-w-0 items-center gap-2.5">
            <CheckCircle2
              v-if="task.status === 'completed'"
              class="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <Loader2
              v-else-if="task.status === 'running'"
              class="size-4 shrink-0 animate-spin text-foreground"
              aria-hidden="true"
            />
            <XCircle
              v-else-if="task.status === 'failed'"
              class="size-4 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <Circle v-else class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span class="truncate text-sm font-medium text-foreground">{{ task.label }}</span>
            <span class="sr-only">, {{ task.status }}</span>
          </div>
          <span v-if="task.duration" class="shrink-0 text-xs text-muted-foreground tabular-nums">
            {{ task.duration }}
          </span>
        </div>

        <p
          v-if="task.status === 'failed' && task.error"
          class="mt-1.5 pl-6.5 text-xs text-destructive"
        >
          {{ task.error }}
        </p>
      </div>
    </div>
  </div>
</template>
