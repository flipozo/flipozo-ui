<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { MEDIA_CHECKER_CLASS, MEDIA_CHECKER_SM_CLASS, mediaKindIcon } from './helpers'
import type { MediaAsset } from './types'

const props = defineProps<{
  asset: MediaAsset
  variant: 'grid' | 'list' | 'inspector'
}>()

const failed = ref(false)
watch([() => props.asset.id, () => props.asset.url], () => {
  failed.value = false
})
const showImage = computed(() => props.asset.kind === 'image' && props.asset.url && !failed.value)
const background = computed(() => {
  if (!showImage.value)
    return ['bg-gradient-to-br', props.asset.accent ?? 'from-slate-100 to-slate-200']
  return props.variant === 'list'
    ? ['border border-border', MEDIA_CHECKER_SM_CLASS]
    : MEDIA_CHECKER_CLASS
})
</script>

<template>
  <div class="flex items-center justify-center overflow-hidden" :class="background">
    <img
      v-if="showImage"
      :src="asset.url"
      :alt="asset.alt || asset.name"
      class="size-full object-contain"
      :class="[
        variant === 'list' ? 'p-1' : 'p-2',
        variant === 'grid' && 'transition-transform duration-200 group-hover:scale-105',
      ]"
      @error="failed = true"
    />
    <component
      :is="mediaKindIcon(asset.kind)"
      v-else
      class="text-muted-foreground"
      :class="{
        'size-4': variant === 'list',
        'size-10 transition-transform duration-200 group-hover:scale-105': variant === 'grid',
        'size-12': variant === 'inspector',
      }"
      aria-hidden="true"
    />
    <slot />
  </div>
</template>
