<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ImagePlus, X } from '@lucide/vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const props = withDefaults(
  defineProps<{
    modelValue: string[]
    title?: string
    multiple?: boolean
    /** Let the parent upload selected files and supply persistent URLs. */
    managed?: boolean
    accept?: string
    buttonLabel?: string
  }>(),
  {
    title: 'Media',
    multiple: false,
    accept: 'image/*',
    buttonLabel: 'Add Media',
  },
)

const emit = defineEmits<{
  'update:modelValue': [urls: string[]]
  select: [files: File[]]
  remove: [index: number]
}>()

const inputRef = ref<HTMLInputElement | null>(null)

const previews = new Set<string>()
function releaseUnused(keep: string[]) {
  for (const url of previews) {
    if (!keep.includes(url)) {
      URL.revokeObjectURL(url)
      previews.delete(url)
    }
  }
}
watch(() => props.modelValue.slice(), releaseUnused, { flush: 'post' })
onBeforeUnmount(() => releaseUnused([]))

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  if (files.length === 0) return

  input.value = ''
  emit('select', files)
  if (props.managed) return
  const urls = (props.multiple ? files : files.slice(0, 1)).map((file) => {
    const url = URL.createObjectURL(file)
    previews.add(url)
    return url
  })
  if (props.multiple) {
    emit('update:modelValue', [...props.modelValue, ...urls])
  } else {
    emit('update:modelValue', urls)
  }
  // The parent may reject the update or immediately supply uploaded URLs.
  void nextTick(() => releaseUnused(props.modelValue))
}

function handleRemove(index: number) {
  emit('remove', index)
  if (props.managed) return
  emit(
    'update:modelValue',
    props.modelValue.filter((_, i) => i !== index),
  )
}
</script>

<template>
  <Card>
    <CardHeader class="border-b border-border/70 pb-3.5">
      <CardTitle class="text-sm font-medium">{{ title }}</CardTitle>
    </CardHeader>
    <CardContent class="space-y-3 pt-5">
      <input
        ref="inputRef"
        type="file"
        :accept="accept"
        :multiple="multiple"
        class="hidden"
        @change="onFileChange"
      />

      <div v-if="multiple && modelValue.length > 0" class="grid grid-cols-3 gap-2">
        <div
          v-for="(src, idx) in modelValue"
          :key="`${src}-${idx}`"
          class="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted/40"
        >
          <img :src="src" alt="Selected media" class="size-full object-cover" />
          <button
            type="button"
            aria-label="Remove media"
            class="absolute top-1 right-1 cursor-pointer rounded-full bg-card/90 p-0.5 text-foreground shadow-xs hover:bg-card"
            @click="handleRemove(idx)"
          >
            <X class="size-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        v-else-if="!multiple && modelValue.length > 0"
        class="relative overflow-hidden rounded-lg border border-border"
      >
        <img :src="modelValue[0]" alt="Featured media" class="h-36 w-full object-cover" />
        <button
          type="button"
          aria-label="Remove media"
          class="absolute top-2 right-2 cursor-pointer rounded-full bg-card/90 p-1 text-foreground shadow-xs hover:bg-card"
          @click="handleRemove(0)"
        >
          <X class="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <button
        v-if="multiple || modelValue.length === 0"
        type="button"
        class="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
        @click="inputRef?.click()"
      >
        <ImagePlus class="size-4" aria-hidden="true" />
        {{ buttonLabel }}
      </button>
    </CardContent>
  </Card>
</template>
