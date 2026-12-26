<script setup lang="ts">
import { ToolbarButton, ToolbarRoot, ToolbarSeparator } from 'reka-ui'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Palette,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
} from '@lucide/vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/cn'
import type { EditorControls } from './useEditorCommands'
const props = defineProps<{ controls: EditorControls; disabled: boolean }>()
const { exec, applyBlockFormat, insertLink, saveSelection, setTextColor, insertImage, toggleHtml } =
  props.controls
const TEXT_COLORS = ['#1c2732', '#565865', '#f04438', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6']
const toolbarButtonClass =
  'inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:bg-muted aria-[pressed=true]:text-foreground cursor-pointer'
</script>
<template>
  <ToolbarRoot
    aria-label="Text formatting"
    class="flex flex-wrap items-center gap-0.5 border-b border-border bg-[#f9fafb] px-2 py-1.5"
    @pointerdown.capture="saveSelection"
  >
    <Select
      :model-value="controls.blockFormat"
      :disabled="disabled || controls.showHtml"
      @update:model-value="applyBlockFormat(String($event))"
    >
      <SelectTrigger
        aria-label="Text style"
        class="mr-1 h-8 w-auto whitespace-nowrap rounded-md border-border bg-card px-2.5 text-xs font-medium text-foreground"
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
      :aria-pressed="controls.activeFormats.bold"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('bold')"
    >
      <Bold class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Italic"
      title="Italic"
      :aria-pressed="controls.activeFormats.italic"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('italic')"
    >
      <Italic class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Underline"
      title="Underline"
      :aria-pressed="controls.activeFormats.underline"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('underline')"
    >
      <Underline class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Strikethrough"
      title="Strikethrough"
      :aria-pressed="controls.activeFormats.strikeThrough"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('strikeThrough')"
    >
      <Strikethrough class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarSeparator class="mx-1 h-5 w-px bg-border" />

    <ToolbarButton
      type="button"
      aria-label="Bulleted list"
      title="Bulleted list"
      :aria-pressed="controls.activeFormats.unorderedList"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('insertUnorderedList')"
    >
      <List class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Numbered list"
      title="Numbered list"
      :aria-pressed="controls.activeFormats.orderedList"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('insertOrderedList')"
    >
      <ListOrdered class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Insert link"
      title="Insert link"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="insertLink"
    >
      <Link2 class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Blockquote"
      title="Blockquote"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="applyBlockFormat('blockquote')"
    >
      <Quote class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarSeparator class="mx-1 h-5 w-px bg-border" />

    <ToolbarButton
      type="button"
      aria-label="Align left"
      title="Align left"
      :aria-pressed="controls.activeFormats.justifyLeft"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('justifyLeft')"
    >
      <AlignLeft class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Align center"
      title="Align center"
      :aria-pressed="controls.activeFormats.justifyCenter"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('justifyCenter')"
    >
      <AlignCenter class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Align right"
      title="Align right"
      :aria-pressed="controls.activeFormats.justifyRight"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('justifyRight')"
    >
      <AlignRight class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarSeparator class="mx-1 h-5 w-px bg-border" />

    <Popover>
      <PopoverTrigger as-child>
        <ToolbarButton
          type="button"
          aria-label="Text color"
          title="Text color"
          :disabled="disabled || controls.showHtml"
          :class="toolbarButtonClass"
          @mousedown.prevent="saveSelection"
        >
          <Palette class="size-4" aria-hidden="true" />
        </ToolbarButton>
      </PopoverTrigger>
      <PopoverContent align="start" class="w-auto p-2.5">
        <div class="flex items-center gap-1.5">
          <button
            v-for="color in TEXT_COLORS"
            :key="color"
            type="button"
            :aria-label="`Set text color ${color}`"
            :style="{ backgroundColor: color }"
            class="size-5 rounded-full border border-border transition-transform hover:scale-110 cursor-pointer"
            @mousedown.prevent
            @click="setTextColor(color)"
          />
          <input
            type="color"
            aria-label="Custom text color"
            class="size-6 cursor-pointer rounded border border-border bg-transparent p-0"
            @input="setTextColor(($event.target as HTMLInputElement).value)"
          />
        </div>
      </PopoverContent>
    </Popover>

    <ToolbarButton
      type="button"
      aria-label="Insert image"
      title="Insert image"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="insertImage"
    >
      <ImagePlus class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Clear formatting"
      title="Clear formatting"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('removeFormat')"
    >
      <RemoveFormatting class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Undo"
      title="Undo"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('undo')"
    >
      <Undo2 class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarButton
      type="button"
      aria-label="Redo"
      title="Redo"
      :disabled="disabled || controls.showHtml"
      :class="toolbarButtonClass"
      @mousedown.prevent
      @click="exec('redo')"
    >
      <Redo2 class="size-4" aria-hidden="true" />
    </ToolbarButton>

    <ToolbarSeparator class="mx-1 h-4 w-px bg-border" />

    <ToolbarButton
      type="button"
      aria-label="Toggle HTML source"
      title="Toggle HTML source"
      :aria-pressed="controls.showHtml"
      :disabled="disabled"
      :class="cn(toolbarButtonClass, controls.showHtml && 'bg-muted text-foreground')"
      @mousedown.prevent
      @click="toggleHtml"
    >
      <Code2 class="size-4" aria-hidden="true" />
    </ToolbarButton>
  </ToolbarRoot>
</template>
