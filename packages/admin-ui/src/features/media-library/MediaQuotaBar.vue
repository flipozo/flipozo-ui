<script setup lang="ts">
import { computed } from 'vue'
import { Progress } from '@/components/ui/progress'
import { formatFileSize } from '@/lib/formatters'

const props = defineProps<{
  usedBytes: number
  quotaBytes?: number | null
  label?: string
}>()

const hasQuota = computed(() => typeof props.quotaBytes === 'number' && props.quotaBytes > 0)

const storagePercent = computed(() =>
  hasQuota.value ? Math.min(100, Math.round((props.usedBytes / props.quotaBytes!) * 100)) : 0,
)
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted-foreground"
  >
    <div class="flex items-center gap-2">
      <span v-if="label" class="text-muted-foreground">{{ label }}</span>
      <span class="font-medium text-foreground tabular-nums">
        {{ formatFileSize(usedBytes) }}
      </span>
      <span v-if="hasQuota">of {{ formatFileSize(quotaBytes!) }} used</span>
      <span v-else>used</span>
    </div>
    <div v-if="hasQuota" class="flex w-48 items-center gap-2">
      <Progress :model-value="storagePercent" aria-label="Storage used" class="h-1.5" />
      <span class="tabular-nums">{{ storagePercent }}%</span>
    </div>
  </div>
</template>
