import { useLayoutStorage } from './useLayoutStorage'
import { parseBuilderLayout } from '../layoutSchema'
import { computed, ref, watch } from 'vue'
import { useToast } from '@/composables/useToast'
import {
  builderUid,
  createElementFromCatalog,
  type BuilderConfig,
  type BuilderElement,
  type BuilderLayout,
  type BuilderMode,
  type BuilderRow,
  type DeviceKey,
} from '../types'

export function useLayoutBuilder(config: BuilderConfig) {
  const toast = useToast()

  const { layouts, activeLayoutId, loading, saving, loadError, saveError, retryLoad, persist } =
    useLayoutStorage(config)
  const searchQuery = ref('')
  const mode = ref<BuilderMode>('list')
  const device = ref<DeviceKey>('desktop')

  const addModalOpen = ref(false)
  const addTarget = ref<{ rowId: string; colKey: string } | null>(null)

  const configModalOpen = ref(false)
  const configTarget = ref<{ rowId: string; colKey: string; elementId: string } | null>(null)

  const rowModalOpen = ref(false)
  const rowTargetId = ref<string | null>(null)

  const settingsModalOpen = ref(false)
  const importModalOpen = ref(false)

  const previewUrl = ref('')
  const iframeRef = ref<HTMLIFrameElement | null>(null)

  const filteredLayouts = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    if (!q) return layouts.value
    return layouts.value.filter((l) => l.name.toLowerCase().includes(q))
  })

  const activeLayout = computed<BuilderLayout | null>(
    () => layouts.value.find((l) => l.id === activeLayoutId.value) ?? null,
  )

  const activeRows = computed<BuilderRow[]>(() => activeLayout.value?.devices[device.value] ?? [])

  const editingRow = computed<BuilderRow | null>(() => {
    if (!rowTargetId.value) return null
    return activeRows.value.find((r) => r.id === rowTargetId.value) ?? null
  })

  const editingElement = computed<BuilderElement | null>(() => {
    const target = configTarget.value
    if (!target) return null
    const row = activeRows.value.find((r) => r.id === target.rowId)
    return row?.columns[target.colKey]?.find((e) => e.id === target.elementId) ?? null
  })

  const editingElementDef = computed(() => {
    if (!editingElement.value) return null
    return config.catalog.find((e) => e.type === editingElement.value!.type) ?? null
  })

  function postSchemaToIframe() {
    if (!previewUrl.value.trim() || !iframeRef.value?.contentWindow || !activeLayout.value) return
    try {
      const origin = new URL(previewUrl.value, window.location.origin).origin
      iframeRef.value.contentWindow.postMessage(
        { type: config.messageType, layout: JSON.parse(JSON.stringify(activeLayout.value)) },
        origin,
      )
    } catch {
      // ignore invalid URL
    }
  }

  watch(activeLayout, postSchemaToIframe, { deep: true })

  const label = config.singularLabel[0]!.toUpperCase() + config.singularLabel.slice(1)
  function commitList(next: BuilderLayout[], done: () => void) {
    return persist(next, () => {
      layouts.value = next
      if (!next.some((l) => l.id === activeLayoutId.value)) activeLayoutId.value = next[0]!.id
      done()
    })
  }

  function addNewLayout() {
    const next = config.createDefaultLayout(label + ' layout ' + (layouts.value.length + 1), false)
    return commitList([...layouts.value, next], () => openEditor(next.id))
  }

  function openEditor(id: string) {
    if (saving.value || !layouts.value.some((l) => l.id === id)) return
    activeLayoutId.value = id
    device.value = 'desktop'
    mode.value = 'backend'
  }

  function setAsDefault(id: string) {
    if (!layouts.value.some((l) => l.id === id)) return false
    const next = layouts.value.map((l) => ({ ...l, isDefault: l.id === id }))
    return commitList(next, () =>
      toast.success(
        'Default ' + config.singularLabel + ' updated',
        'This layout is now active by default.',
      ),
    )
  }

  function appendCopy(layout: BuilderLayout, action: 'imported' | 'duplicated') {
    layout.id = builderUid(config.kind === 'header' ? 'hdr' : 'ftr')
    layout.isDefault = false
    layout.updatedAt = new Date().toISOString().slice(0, 10)
    if (action === 'duplicated') layout.name += ' (Copy)'
    return commitList([...layouts.value, layout], () => {
      if (action === 'imported') importModalOpen.value = false
      toast.success(label + ' ' + action, 'Added "' + layout.name + '" to your layouts.')
    })
  }

  function duplicateLayout(layout: BuilderLayout) {
    try {
      return appendCopy(parseBuilderLayout(layout, config), 'duplicated')
    } catch {
      toast.error('Cannot duplicate layout', 'Check the layout name and settings.')
      return false
    }
  }

  function deleteLayout(id: string) {
    if (layouts.value.length <= 1) {
      toast.error(
        'At least one ' + config.singularLabel + ' layout is required',
        'Create another layout before deleting this one.',
      )
      return false
    }
    const next = layouts.value.filter((l) => l.id !== id)
    if (next.length === layouts.value.length) return false
    if (!next.some((l) => l.isDefault)) next[0] = { ...next[0]!, isDefault: true }
    return commitList(next, () => toast.info(label + ' deleted', 'The layout has been removed.'))
  }

  function exportJson(layout: BuilderLayout) {
    let serialized: string
    try {
      serialized = JSON.stringify(parseBuilderLayout(layout, config), null, 2)
    } catch {
      toast.error('Cannot export layout', 'Check the layout name and settings.')
      return
    }
    const blob = new Blob([serialized], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${layout.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('JSON exported', `Downloaded ${layout.name} layout schema.`)
  }

  function importJson(raw: string) {
    try {
      return appendCopy(parseBuilderLayout(JSON.parse(raw), config), 'imported')
    } catch (error) {
      saveError.value =
        error instanceof SyntaxError
          ? 'Check the JSON syntax.'
          : error instanceof Error
            ? error.message
            : 'Invalid layout.'
      toast.error('Cannot import layout', saveError.value)
      return false
    }
  }

  function saveActive() {
    const current = activeLayout.value
    if (!current) return false
    const updatedAt = new Date().toISOString().slice(0, 10)
    const next = layouts.value.map((l) => (l.id === current.id ? { ...l, updatedAt } : l))
    return persist(next, () => {
      current.updatedAt = updatedAt
      toast.success(label + ' saved', 'Changes to "' + current.name + '" have been saved.')
    })
  }

  function openAddModal(rowId: string, colKey: string) {
    addTarget.value = { rowId, colKey }
    addModalOpen.value = true
  }

  function insertElement(type: string) {
    if (!addTarget.value) return
    const row = activeRows.value.find((r) => r.id === addTarget.value!.rowId)
    if (!row) return
    const col = row.columns[addTarget.value.colKey] ?? (row.columns[addTarget.value.colKey] = [])
    const el = createElementFromCatalog(config.catalog, type)
    col.push(el)
    addModalOpen.value = false
    configTarget.value = { rowId: row.id, colKey: addTarget.value.colKey, elementId: el.id }
    configModalOpen.value = true
  }

  function openConfigureElement(rowId: string, colKey: string, elementId: string) {
    configTarget.value = { rowId, colKey, elementId }
    configModalOpen.value = true
  }

  function duplicateElement(rowId: string, colKey: string, elementId: string) {
    const row = activeRows.value.find((r) => r.id === rowId)
    const arr = row?.columns[colKey]
    if (!arr) return
    const idx = arr.findIndex((e) => e.id === elementId)
    if (idx === -1) return
    const src = arr[idx]!
    arr.splice(idx + 1, 0, { id: builderUid('el'), type: src.type, settings: { ...src.settings } })
  }

  function deleteElement(rowId: string, colKey: string, elementId: string) {
    const row = activeRows.value.find((r) => r.id === rowId)
    if (!row?.columns[colKey]) return
    row.columns[colKey] = row.columns[colKey].filter((e) => e.id !== elementId)
  }

  function moveElement(
    from: { rowId: string; colKey: string; elementId: string },
    to: { rowId: string; colKey: string },
  ) {
    const srcRow = activeRows.value.find((r) => r.id === from.rowId)
    const dstRow = activeRows.value.find((r) => r.id === to.rowId)
    if (!srcRow || !dstRow) return
    const srcArr = srcRow.columns[from.colKey]
    if (!srcArr) return
    const idx = srcArr.findIndex((e) => e.id === from.elementId)
    if (idx === -1) return
    const [moved] = srcArr.splice(idx, 1)
    if (!moved) return
    const dstArr = dstRow.columns[to.colKey] ?? (dstRow.columns[to.colKey] = [])
    dstArr.push(moved)
  }

  function openRowSettings(rowId: string) {
    rowTargetId.value = rowId
    rowModalOpen.value = true
  }

  function updateElementSetting(key: string, value: string | number | boolean) {
    if (!editingElement.value) return
    editingElement.value.settings = { ...editingElement.value.settings, [key]: value }
  }

  function updateEditingRow(patch: Partial<BuilderRow>) {
    if (!editingRow.value) return
    Object.assign(editingRow.value, patch)
  }

  return {
    loading,
    saving,
    loadError,
    saveError,
    retryLoad,
    layouts,
    filteredLayouts,
    searchQuery,
    mode,
    activeLayout,
    activeRows,
    device,
    addModalOpen,
    configModalOpen,
    rowModalOpen,
    settingsModalOpen,
    importModalOpen,
    editingRow,
    editingElement,
    editingElementDef,
    previewUrl,
    iframeRef,
    postSchemaToIframe,
    addNewLayout,
    openEditor,
    setAsDefault,
    duplicateLayout,
    deleteLayout,
    exportJson,
    importJson,
    saveActive,
    openAddModal,
    insertElement,
    openConfigureElement,
    duplicateElement,
    deleteElement,
    moveElement,
    openRowSettings,
    updateElementSetting,
    updateEditingRow,
  }
}
