<script setup lang="ts">
import { computed } from 'vue'
import { ChevronsUpDown, Copy, ExternalLink, Info } from '@lucide/vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type { PublishingStatusOption } from './types'

const props = withDefaults(
  defineProps<{
    title?: string
    status: string
    statusOptions?: PublishingStatusOption[]
    slug: string
    slugPlaceholder?: string
    baseUrl?: string
    viewLabel?: string
  }>(),
  {
    title: 'Publishing',
    statusOptions: () => [
      { value: 'draft', label: 'Draft' },
      { value: 'scheduled', label: 'Scheduled' },
      { value: 'private', label: 'Private' },
      { value: 'published', label: 'Publish' },
    ],
    slugPlaceholder: 'set-slug',
    baseUrl: '',
    viewLabel: 'View',
  },
)

const emit = defineEmits<{
  'update:status': [value: string]
  'update:slug': [value: string]
  'copy-url': [url: string]
}>()

defineSlots<{
  extra?: () => unknown
}>()

const activeStatusLabel = computed(
  () => props.statusOptions.find((opt) => opt.value === props.status)?.label ?? props.status,
)

const fullUrl = computed(() => {
  const base = props.baseUrl.replace(/\/+$/, '')
  const path = props.slug.replace(/^\/+/, '')
  return base ? `${base}/${path}` : `/${path}`
})

function handleCopy() {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(fullUrl.value)
  }
  emit('copy-url', fullUrl.value)
}
</script>

<template>
  <Card>
    <CardHeader class="border-b border-border/70 pb-3.5">
      <CardTitle class="text-sm font-medium">{{ title }}</CardTitle>
    </CardHeader>
    <CardContent class="space-y-4 pt-5">
      <div class="flex items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground">
          Status
          <Info class="size-3.5 text-muted-foreground" aria-hidden="true" />
        </span>
        <Popover>
          <PopoverTrigger>
            <button
              type="button"
              class="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium text-foreground transition-colors hover:bg-muted"
            >
              <span>{{ activeStatusLabel }}</span>
              <ChevronsUpDown class="size-3.5 text-muted-foreground" aria-hidden="true" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" class="w-64 p-4">
            <RadioGroup
              :model-value="status"
              class="flex flex-col gap-3"
              @update:model-value="emit('update:status', String($event))"
            >
              <label
                v-for="opt in statusOptions"
                :key="opt.value"
                class="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground"
              >
                <RadioGroupItem :value="opt.value" />
                {{ opt.label }}
              </label>
            </RadioGroup>
          </PopoverContent>
        </Popover>
      </div>

      <div class="flex items-center justify-between gap-2">
        <a
          :href="fullUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground"
        >
          URL Slug
          <ExternalLink class="size-3.5 text-muted-foreground" aria-hidden="true" />
        </a>

        <Popover>
          <PopoverTrigger>
            <button
              type="button"
              class="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium text-foreground transition-colors hover:bg-muted"
            >
              <span class="max-w-[140px] truncate">{{ slug || slugPlaceholder }}</span>
              <ChevronsUpDown class="size-3.5 text-muted-foreground" aria-hidden="true" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" class="w-72 p-4">
            <div class="space-y-3">
              <p class="text-sm font-semibold text-foreground">URL</p>
              <div class="space-y-1.5">
                <label
                  class="inline-flex items-center gap-1.5 text-xs font-medium text-foreground"
                >
                  Permalink
                  <Info class="size-3.5 text-muted-foreground" aria-hidden="true" />
                </label>
                <Input
                  :model-value="slug"
                  :placeholder="slugPlaceholder"
                  @update:model-value="emit('update:slug', String($event))"
                />
              </div>
              <div class="space-y-1">
                <p class="text-xs font-medium text-foreground">{{ viewLabel }}</p>
                <div class="flex items-center justify-between gap-2">
                  <a
                    :href="fullUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="truncate text-xs text-muted-foreground underline hover:text-foreground"
                  >
                    {{ fullUrl }}
                  </a>
                  <button
                    type="button"
                    aria-label="Copy permalink"
                    class="cursor-pointer rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    @click="handleCopy"
                  >
                    <Copy class="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div v-if="$slots.extra" class="space-y-2.5 pt-2">
        <slot name="extra" />
      </div>
    </CardContent>
  </Card>
</template>
