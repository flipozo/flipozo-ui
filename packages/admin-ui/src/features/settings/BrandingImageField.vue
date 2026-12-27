<script setup lang="ts">
import { computed, ref } from 'vue'
import { Upload } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { rowClass } from './siteSettings'
import type { BrandingAssetVariant } from './types'
const props = defineProps<{
  variant: BrandingAssetVariant
  src?: string
  accept: string
  error?: string
}>()
const emit = defineEmits<{ upload: [file: File]; remove: [] }>()
const input = ref<HTMLInputElement>()
const details = computed(
  () =>
    ({
      light: {
        name: 'light site logo',
        title: 'Site Logo (Light Background)',
        description: 'Used on light admin, app & auth pages. Recommended width: 512px minimum.',
      },
      dark: {
        name: 'dark site logo',
        title: 'Site Logo (Dark Background)',
        description:
          'Used on the dark landing header & footer. Falls back to the light logo if empty.',
      },
      favicon: {
        name: 'favicon',
        title: 'Favicon',
        description:
          'Shown in browser tabs and bookmarks. Recommended: 32×32 or 64×64 PNG, SVG, or ICO.',
      },
    })[props.variant],
)
function onChange() {
  const file = input.value?.files?.[0]
  if (!file || !input.value) return
  input.value.value = ''
  emit('upload', file)
}
</script>
<template>
  <div :class="rowClass">
    <div>
      <p class="text-sm font-medium text-foreground">{{ details.title }}</p>
      <p class="mt-0.5 text-xs text-muted-foreground">{{ details.description }}</p>
    </div>
    <div class="space-y-1.5 md:col-span-2">
      <input
        ref="input"
        type="file"
        :aria-label="'Choose ' + details.name"
        :accept="accept"
        class="hidden"
        @change="onChange"
      />
      <div v-if="src" class="flex items-center gap-3">
        <div
          class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border"
          :class="[
            variant === 'dark' ? 'border-zinc-800 bg-zinc-950' : 'border-border bg-white',
            variant === 'favicon' ? 'p-2' : 'p-1.5',
          ]"
        >
          <img
            :src="src"
            :alt="details.title"
            class="object-contain"
            :class="variant === 'favicon' ? 'size-8' : 'max-h-full max-w-full'"
          />
        </div>
        <button
          type="button"
          class="cursor-pointer text-sm font-medium text-destructive underline underline-offset-4 hover:opacity-80"
          :aria-label="'Remove ' + details.name"
          @click="emit('remove')"
        >
          Remove
        </button>
      </div>
      <Button
        v-else
        type="button"
        variant="outline"
        class="border-dashed"
        :aria-label="'Add Media for ' + details.name"
        @click="input?.click()"
      >
        <Upload class="size-4" aria-hidden="true" /> Add Media
      </Button>
      <p v-if="error" role="alert" class="text-xs text-destructive">{{ error }}</p>
    </div>
  </div>
</template>
