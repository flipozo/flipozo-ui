<script setup lang="ts">
import { ref, watch } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { formatFileSize } from '@/lib/formatters'
import { MEDIA_CHECKER_CLASS, mediaKindIcon } from './helpers'
import type { MediaAsset } from './types'

const props = withDefaults(
  defineProps<{
    assets: MediaAsset[]
    selectedIds: string[]
    selectable?: boolean
  }>(),
  {
    selectable: true,
  },
)

const emit = defineEmits<{
  select: [asset: MediaAsset]
  'toggle-select': [id: string]
}>()

const failedIds = ref<Set<string>>(new Set())

function markImageFailed(id: string) {
  const next = new Set(failedIds.value)
  next.add(id)
  failedIds.value = next
}

watch(
  () => props.assets,
  () => {
    if (failedIds.value.size > 0) {
      failedIds.value = new Set()
    }
  },
)

function hasPreviewImage(asset: MediaAsset): boolean {
  return asset.kind === 'image' && Boolean(asset.url) && !failedIds.value.has(asset.id)
}

function isSelected(id: string): boolean {
  return props.selectedIds.includes(id)
}
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
    <div
      v-for="asset in assets"
      :key="asset.id"
      class="group relative flex flex-col overflow-hidden rounded-lg border bg-card transition-colors"
      :class="
        isSelected(asset.id)
          ? 'border-primary ring-1 ring-primary'
          : 'border-border hover:border-foreground/30'
      "
    >
      <div
        class="relative flex aspect-4/3 cursor-pointer items-center justify-center overflow-hidden"
        :class="
          hasPreviewImage(asset)
            ? MEDIA_CHECKER_CLASS
            : ['bg-gradient-to-br', asset.accent ?? 'from-slate-100 to-slate-200']
        "
        @click="emit('select', asset)"
      >
        <img
          v-if="hasPreviewImage(asset)"
          :src="asset.url"
          :alt="asset.alt || asset.name"
          class="size-full object-contain p-2 transition-transform duration-200 group-hover:scale-105"
          @error="markImageFailed(asset.id)"
        />
        <component
          :is="mediaKindIcon(asset.kind)"
          v-else
          class="size-10 text-muted-foreground transition-transform duration-200 group-hover:scale-105"
          aria-hidden="true"
        />

        <div
          v-if="selectable"
          class="absolute top-2.5 left-2.5 inline-flex items-center justify-center rounded-md bg-card/90 p-1 shadow-xs"
          @click.stop
        >
          <Checkbox
            :model-value="isSelected(asset.id)"
            :aria-label="`Select ${asset.name}`"
            @update:model-value="emit('toggle-select', asset.id)"
          />
        </div>

        <Badge variant="outline" class="absolute right-2.5 bottom-2.5 bg-card/90 uppercase">
          {{ asset.kind }}
        </Badge>
      </div>

      <button
        type="button"
        class="flex flex-1 cursor-pointer flex-col justify-between gap-1.5 p-3 text-left"
        @click="emit('select', asset)"
      >
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-foreground">{{ asset.title }}</p>
          <p class="truncate text-xs text-muted-foreground">{{ asset.name }}</p>
        </div>
        <div
          class="flex items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums"
        >
          <span>{{ formatFileSize(asset.size) }}</span>
          <span>{{ asset.dimensions ?? asset.duration ?? asset.folder }}</span>
        </div>
      </button>
    </div>
  </div>
</template>
