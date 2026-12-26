import { reactive, ref, type Ref } from 'vue'
import { sanitizeImageUrl, sanitizeUrl, sanitizeHtml } from '@/lib/sanitize'
type EditorCommand =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strikeThrough'
  | 'insertUnorderedList'
  | 'insertOrderedList'
  | 'justifyLeft'
  | 'justifyCenter'
  | 'justifyRight'
  | 'undo'
  | 'redo'
  | 'removeFormat'
export type EditorControls = ReturnType<typeof useEditorCommands>['controls']

export function useEditorCommands(
  editorRef: Ref<HTMLDivElement | null>,
  disabled: () => boolean,
  commit: (html: string) => void,
) {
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

  const showHtml = ref(false)
  const source = ref('')
  let savedRange: Range | null = null

  function saveSelection() {
    const selection = window.getSelection()
    if (!selection?.rangeCount) return
    const range = selection.getRangeAt(0)
    if (editorRef.value?.contains(range.commonAncestorContainer)) savedRange = range.cloneRange()
  }
  function restoreSelection() {
    const range = savedRange
    editorRef.value?.focus()
    if (!range || !editorRef.value?.contains(range.commonAncestorContainer)) return
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
  }
  function syncFromProp(html: string) {
    const editor = editorRef.value
    if (!editor) return
    const safe = sanitizeHtml(html)
    if (editor.innerHTML !== safe) {
      savedRange = null
      editor.innerHTML = safe
      if (showHtml.value) source.value = safe
    }
  }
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
      if (
        block === 'h1' ||
        block === 'h2' ||
        block === 'h3' ||
        block === 'blockquote' ||
        block === 'p'
      ) {
        blockFormat.value = block
      } else {
        blockFormat.value = 'p'
      }
    } catch {
      // Ignore queryCommandState errors in non-DOM test environments
    }
  }

  function emitContent() {
    const editor = editorRef.value
    if (!editor || disabled()) return
    const safe = sanitizeHtml(editor.innerHTML)
    if (safe !== editor.innerHTML) editor.innerHTML = safe
    commit(safe === '<br>' ? '' : safe)
    saveSelection()
    updateActiveFormats()
  }

  function run(
    command:
      | EditorCommand
      | 'formatBlock'
      | 'createLink'
      | 'insertImage'
      | 'foreColor'
      | 'insertHTML'
      | 'insertText',
    value?: string,
  ) {
    if (disabled() || showHtml.value || !editorRef.value) return
    restoreSelection()
    if (command === 'foreColor') document.execCommand('styleWithCSS', false, 'true')
    document.execCommand(command, false, value)
    emitContent()
  }
  function exec(command: EditorCommand) {
    run(command)
  }
  function applyBlockFormat(tag: string) {
    if (['p', 'h1', 'h2', 'h3', 'blockquote'].includes(tag)) run('formatBlock', '<' + tag + '>')
  }
  function insertLink() {
    if (disabled() || showHtml.value) return
    saveSelection()
    const raw = window.prompt('Enter URL', 'https://')
    if (!raw) return
    const url = sanitizeUrl(raw)
    if (url) run('createLink', url)
    else window.alert('Enter a web address, relative path, email or telephone link.')
  }
  function insertImage() {
    if (disabled() || showHtml.value) return
    saveSelection()
    const raw = window.prompt('Enter image URL')
    if (!raw) return
    const url = sanitizeImageUrl(raw)
    if (url) run('insertImage', url)
    else window.alert('Enter an HTTP, HTTPS or relative image URL.')
  }
  function setTextColor(color: string) {
    if (/^#[0-9a-f]{6}$/i.test(color)) run('foreColor', color)
  }
  function paste(event: ClipboardEvent) {
    event.preventDefault()
    if (!event.clipboardData || disabled()) return
    saveSelection()
    const html = event.clipboardData.getData('text/html')
    if (html) run('insertHTML', sanitizeHtml(html))
    else run('insertText', event.clipboardData.getData('text/plain'))
  }
  function updateSource(value: string) {
    if (disabled()) return
    source.value = value
    const safe = sanitizeHtml(value)
    if (editorRef.value) editorRef.value.innerHTML = safe
    commit(safe === '<br>' ? '' : safe)
  }
  function toggleHtml() {
    if (disabled()) return
    savedRange = null
    if (!showHtml.value) source.value = sanitizeHtml(editorRef.value?.innerHTML ?? '')
    else syncFromProp(source.value)
    showHtml.value = !showHtml.value
  }
  const controls = reactive({
    exec,
    applyBlockFormat,
    insertLink,
    insertImage,
    setTextColor,
    showHtml,
    toggleHtml,
    saveSelection,
    blockFormat,
    activeFormats,
  })
  return {
    controls,
    showHtml,
    source,
    updateSource,
    emitContent,
    updateActiveFormats,
    syncFromProp,
    saveSelection,
    paste,
  }
}
