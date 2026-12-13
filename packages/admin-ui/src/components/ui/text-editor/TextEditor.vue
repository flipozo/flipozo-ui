<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { ToolbarButton, ToolbarRoot, ToolbarSeparator } from 'reka-ui'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
} from '@lucide/vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/cn'
import { sanitizeHtml, sanitizeUrl } from '@/lib/sanitize'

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
const blockFormat = ref('p')
const activeFormats = ref({
  bold: false,
  italic: false,
  underline: false,
  strikeThrough: false,
  unorderedList: false,
  orderedList: false,
  justifyLeft: true,
  justifyCenter: false,
  justifyRight: false,
})

function syncFromProp(html: string) {
  if (!editorRef.value) return
  const safe = sanitizeHtml(html)
  if (editorRef.value.innerHTML !== safe) {
    editorRef.value.innerHTML = safe
  }
}

onMounted(() => {
  syncFromProp(props.modelValue)
})

watch(
  () => props.modelValue,
  (next) => {
    syncFromProp(next)
  },
)

function updateActiveFormats() {
  if (typeof document === 'undefined') return
  try {
    activeFormats.value = {
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      strikeThrough: document.queryCommandState('strikeThrough'),
      unorderedList: document.queryCommandState('insertUnorderedList'),
      orderedList: document.queryCommandState('insertOrderedList'),
      justifyLeft: document.queryCommandState('justifyLeft'),
      justifyCenter: document.queryCommandState('justifyCenter'),
      justifyRight: document.queryCommandState('justifyRight'),
    }
    const block = document.queryCommandValue('formatBlock')?.toLowerCase()
    if (block === 'h1' || block === 'h2' || block === 'h3' || block === 'blockquote' || block === 'p') {
      blockFormat.value = block
    } else {
      blockFormat.value = 'p'
    }
  } catch {
    // Ignore queryCommandState errors in non-DOM test environments
  }
}

function emitContent() {
  if (!editorRef.value) return
  const safe = sanitizeHtml(editorRef.value.innerHTML)
  if (editorRef.value.innerHTML !== safe) {
    editorRef.value.innerHTML = safe
  }
  emit('update:modelValue', safe === '<br>' ? '' : safe)
  updateActiveFormats()
}

function exec(command: string, value?: string) {
  if (props.disabled) return
  editorRef.value?.focus()
  // Note: document.execCommand is deprecated; kept intentionally for lightweight formatting without heavy editor deps.
  document.execCommand(command, false, value)
  emitContent()
}

function applyBlockFormat(tag: string) {
  blockFormat.value = tag
  exec('formatBlock', `<${tag}>`)
}

function insertLink() {
  if (props.disabled || typeof window === 'undefined') return
  const raw = window.prompt('Enter URL', 'https://')
  if (!raw) return
  const safe = sanitizeUrl(raw)
  if (!safe) {
    window.alert('Only http, https, mailto, tel, or relative URLs are allowed.')
    return
  }
  exec('createLink', safe)
}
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
    <ToolbarRoot
      aria-label="Text formatting"
      class="flex flex-wrap items-center gap-0.5 border-b border-border bg-[#f9fafb] px-2 py-1.5"
    >
      <Select
        :model-value="blockFormat"
        :disabled="disabled"
        @update:model-value="applyBlockFormat(String($event))"
      >
        <SelectTrigger
          aria-label="Text style"
          class="mr-1 h-8 w-[124px] rounded-md border-border bg-card px-2.5 text-xs font-medium text-foreground"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent class="rounded-lg p-1">
          <SelectItem value="p" class="text-xs">Paragraph</SelectItem>
          <SelectItem value="h1" class="text-xs font-semibold">Heading 1</SelectItem>
          <SelectItem value="h2" class="text-xs font-semibold">Heading 2</SelectItem>
          <SelectItem value="h3" class="text-xs font-semibold">Heading 3</SelectItem>
          <SelectItem value="blockquote" class="text-xs">Quote</SelectItem>
        </SelectContent>
      </Select>

      <ToolbarSeparator class="mx-1 h-5 w-px bg-border" />

      <ToolbarButton
        type="button"
        aria-label="Bold"
        title="Bold"
        :aria-pressed="activeFormats.bold"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer"
        @mousedown.prevent
        @click="exec('bold')"
      >
        <Bold class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Italic"
        title="Italic"
        :aria-pressed="activeFormats.italic"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer"
        @mousedown.prevent
        @click="exec('italic')"
      >
        <Italic class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Underline"
        title="Underline"
        :aria-pressed="activeFormats.underline"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer"
        @mousedown.prevent
        @click="exec('underline')"
      >
        <Underline class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Strikethrough"
        title="Strikethrough"
        :aria-pressed="activeFormats.strikeThrough"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer"
        @mousedown.prevent
        @click="exec('strikeThrough')"
      >
        <Strikethrough class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarSeparator class="mx-1 h-5 w-px bg-border" />

      <ToolbarButton
        type="button"
        aria-label="Bulleted list"
        title="Bulleted list"
        :aria-pressed="activeFormats.unorderedList"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer"
        @mousedown.prevent
        @click="exec('insertUnorderedList')"
      >
        <List class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Numbered list"
        title="Numbered list"
        :aria-pressed="activeFormats.orderedList"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer"
        @mousedown.prevent
        @click="exec('insertOrderedList')"
      >
        <ListOrdered class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Insert link"
        title="Insert link"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
        @mousedown.prevent
        @click="insertLink"
      >
        <Link2 class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Blockquote"
        title="Blockquote"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
        @mousedown.prevent
        @click="applyBlockFormat('blockquote')"
      >
        <Quote class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarSeparator class="mx-1 h-5 w-px bg-border" />

      <ToolbarButton
        type="button"
        aria-label="Align left"
        title="Align left"
        :aria-pressed="activeFormats.justifyLeft"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer"
        @mousedown.prevent
        @click="exec('justifyLeft')"
      >
        <AlignLeft class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Align center"
        title="Align center"
        :aria-pressed="activeFormats.justifyCenter"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer"
        @mousedown.prevent
        @click="exec('justifyCenter')"
      >
        <AlignCenter class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Align right"
        title="Align right"
        :aria-pressed="activeFormats.justifyRight"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer"
        @mousedown.prevent
        @click="exec('justifyRight')"
      >
        <AlignRight class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarSeparator class="mx-1 h-5 w-px bg-border" />

      <ToolbarButton
        type="button"
        aria-label="Clear formatting"
        title="Clear formatting"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
        @mousedown.prevent
        @click="exec('removeFormat')"
      >
        <RemoveFormatting class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Undo"
        title="Undo"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
        @mousedown.prevent
        @click="exec('undo')"
      >
        <Undo2 class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        type="button"
        aria-label="Redo"
        title="Redo"
        :disabled="disabled"
        class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
        @mousedown.prevent
        @click="exec('redo')"
      >
        <Redo2 class="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>
    </ToolbarRoot>

    <div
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
      @input="emitContent"
      @keyup="updateActiveFormats"
      @mouseup="updateActiveFormats"
    />
  </div>
</template>
