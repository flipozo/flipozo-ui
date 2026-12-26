<script setup lang="ts">
import { computed } from 'vue'
import { Folder } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { formatFileSize } from '@/lib/formatters'
import MediaPreview from './MediaPreview.vue'
import type { MediaAsset } from './types'

const props = withDefaults(
  defineProps<{
    folderLabels?: ReadonlyMap<string, string>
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
  'toggle-all': [checked: boolean]
}>()

defineSlots<{
  'row-actions'?: (props: { asset: MediaAsset }) => unknown
}>()

const selected = computed(() => new Set(props.selectedIds))

function isSelected(id: string): boolean {
  return selected.value.has(id)
}

const allSelected = computed(
  () => props.assets.length > 0 && props.assets.every((asset) => isSelected(asset.id)),
)

const someSelected = computed(() => {
  const count = props.assets.filter((asset) => isSelected(asset.id)).length
  return count > 0 && count < props.assets.length
})
</script>

<template>
  <Card class="overflow-hidden">
    <div class="w-full overflow-x-auto">
      <table class="w-full border-collapse text-left text-sm">
        <thead class="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
          <tr>
            <th v-if="selectable" scope="col" class="w-10 px-4 py-2.5">
              <Checkbox
                :model-value="allSelected ? true : someSelected ? 'indeterminate' : false"
                aria-label="Select all media assets"
                @update:model-value="emit('toggle-all', $event === true)"
              />
            </th>
            <th scope="col" class="px-4 py-2.5 font-medium">Name</th>
            <th scope="col" class="px-4 py-2.5 font-medium">Type</th>
            <th scope="col" class="px-4 py-2.5 font-medium">Folder</th>
            <th scope="col" class="px-4 py-2.5 text-right font-medium">Size</th>
            <th scope="col" class="px-4 py-2.5 text-right font-medium">Uploaded</th>
            <th v-if="$slots['row-actions']" scope="col" class="px-4 py-2.5 text-right font-medium">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border">
          <tr v-for="asset in assets" :key="asset.id" class="transition-colors hover:bg-muted/40">
            <td v-if="selectable" class="w-10 px-4 py-3">
              <Checkbox
                :model-value="isSelected(asset.id)"
                :aria-label="`Select ${asset.name}`"
                @update:model-value="emit('toggle-select', asset.id)"
              />
            </td>
            <td class="px-4 py-3">
              <div class="flex min-w-0 items-center gap-3">
                <MediaPreview :asset="asset" variant="list" class="size-10 shrink-0 rounded-lg" />
                <button
                  type="button"
                  class="min-w-0 cursor-pointer text-left"
                  @click="emit('select', asset)"
                >
                  <p class="truncate text-sm font-medium text-foreground hover:underline">
                    {{ asset.title }}
                  </p>
                  <p class="truncate text-xs text-muted-foreground">{{ asset.name }}</p>
                </button>
              </div>
            </td>
            <td class="px-4 py-3">
              <Badge variant="outline" class="uppercase">{{ asset.kind }}</Badge>
            </td>
            <td class="px-4 py-3">
              <Badge variant="outline" class="gap-1">
                <Folder class="size-3" aria-hidden="true" />
                {{ folderLabels?.get(asset.folder) ?? asset.folder }}
              </Badge>
            </td>
            <td class="px-4 py-3 text-right text-xs text-muted-foreground tabular-nums">
              {{ formatFileSize(asset.size) }}
            </td>
            <td class="px-4 py-3 text-right text-xs text-muted-foreground tabular-nums">
              {{ asset.uploadedAt }}
            </td>
            <td v-if="$slots['row-actions']" class="px-4 py-3 text-right whitespace-nowrap">
              <slot name="row-actions" :asset="asset" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </Card>
</template>
