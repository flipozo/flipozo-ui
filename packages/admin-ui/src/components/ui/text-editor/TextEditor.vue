<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { cn } from '@/lib/cn'
import TextEditorToolbar from './TextEditorToolbar.vue'
import { useEditorCommands } from './useEditorCommands'
const props = withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
    disabled?: boolean
    minHeightClass?: string
    class?: string
  }>(),
  {
    modelValue: '',
    placeholder: 'Write something...',
    disabled: false,
    minHeightClass: 'min-h-[180px]',
  },
)

const emit = defineEmits<{
  'update:modelValue': [html: string]
}>()

const editorRef = ref<HTMLDivElement | null>(null)
const {
  controls,
  showHtml,
  source,
  updateSource,
  emitContent,
  updateActiveFormats,
  syncFromProp,
  saveSelection,
  paste,
} = useEditorCommands(
  editorRef,
  () => props.disabled,
  (html) => emit('update:modelValue', html),
)
onMounted(() => {
  syncFromProp(props.modelValue)
})

watch(
  () => props.modelValue,
  (next) => {
    syncFromProp(next)
  },
)
</script>
<template>
  <div
    :class="
      cn(
        'w-full overflow-hidden rounded-lg border border-border bg-card',
        disabled && 'opacity-60',
        props.class,
      )
    "
  >
    <slot name="toolbar" :controls="controls" :disabled="disabled">
      <TextEditorToolbar :controls="controls" :disabled="disabled" />
    </slot>
    <textarea
      v-if="showHtml"
      :value="source"
      :disabled="disabled"
      aria-label="HTML source"
      class="min-h-[160px] w-full resize-y bg-card p-3 font-mono text-xs text-foreground focus:outline-none"
      @input="updateSource(($event.target as HTMLTextAreaElement).value)"
    />

    <div
      v-show="!showHtml"
      ref="editorRef"
      role="textbox"
      aria-multiline="true"
      aria-label="Rich text editor"
      :aria-disabled="disabled ? 'true' : undefined"
      :contenteditable="!disabled"
      :data-placeholder="placeholder"
      :class="
        cn(
          'w-full resize-y overflow-auto p-3 text-sm leading-relaxed text-foreground focus:outline-none [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:text-title [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-title [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-title [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 empty:before:pointer-events-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]',
          minHeightClass,
        )
      "
      @paste="paste"
      @blur="saveSelection"
      @input="emitContent"
      @keyup="updateActiveFormats"
      @mouseup="updateActiveFormats"
    />
  </div>
</template>
