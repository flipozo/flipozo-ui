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

  function loadLayouts(): BuilderLayout[] {
    try {
      const raw = localStorage.getItem(config.storageKey)
      if (raw) {
        const parsed = JSON.parse(raw) as BuilderLayout[]
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {
      // ignore storage errors
    }
    return [config.createDefaultLayout()]
  }

  const layouts = ref<BuilderLayout[]>(loadLayouts())
  const searchQuery = ref('')
  const mode = ref<BuilderMode>('list')
  const activeLayoutId = ref(layouts.value[0]?.id ?? '')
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

  function persist() {
    try {
      localStorage.setItem(config.storageKey, JSON.stringify(layouts.value))
    } catch {
      // ignore storage errors
    }
  }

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

  function addNewLayout() {
    const next = config.createDefaultLayout(
      `${config.singularLabel[0]!.toUpperCase()}${config.singularLabel.slice(1)} layout ${layouts.value.length + 1}`,
      false,
    )
    layouts.value.push(next)
    persist()
    openEditor(next.id)
  }

  function openEditor(id: string) {
    activeLayoutId.value = id
    device.value = 'desktop'
    mode.value = 'backend'
  }

  function setAsDefault(id: string) {
    layouts.value = layouts.value.map((l) => ({ ...l, isDefault: l.id === id }))
    persist()
    toast.success(
      `Default ${config.singularLabel} updated`,
      'This layout is now active by default.',
    )
  }

  function duplicateLayout(layout: BuilderLayout) {
    const clone = JSON.parse(JSON.stringify(layout)) as BuilderLayout
    clone.id = builderUid(config.kind === 'header' ? 'hdr' : 'ftr')
    clone.name = `${layout.name} (Copy)`
    clone.isDefault = false
    clone.updatedAt = new Date().toISOString().slice(0, 10)
    layouts.value.push(clone)
    persist()
    toast.success(
      `${config.singularLabel[0]!.toUpperCase()}${config.singularLabel.slice(1)} duplicated`,
      `Created "${clone.name}".`,
    )
  }

  function deleteLayout(id: string) {
    if (layouts.value.length <= 1) {
      toast.error(
        `At least one ${config.singularLabel} layout is required`,
        'Create another layout before deleting this one.',
      )
      return
    }
    layouts.value = layouts.value.filter((l) => l.id !== id)
    if (!layouts.value.some((l) => l.isDefault)) {
      layouts.value[0]!.isDefault = true
    }
    persist()
    toast.info(
      `${config.singularLabel[0]!.toUpperCase()}${config.singularLabel.slice(1)} deleted`,
      'The layout has been removed.',
    )
  }

  function exportJson(layout: BuilderLayout) {
    const blob = new Blob([JSON.stringify(layout, null, 2)], { type: 'application/json' })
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
      const parsed = JSON.parse(raw) as BuilderLayout
      if (!parsed.devices?.desktop || !parsed.devices?.mobile) {
        toast.error(
          `Invalid ${config.singularLabel} schema JSON`,
          'Expected desktop and mobile device configurations.',
        )
        return false
      }
      parsed.id = builderUid(config.kind === 'header' ? 'hdr' : 'ftr')
      parsed.isDefault = false
      parsed.name = parsed.name || `Imported ${config.singularLabel}`
      parsed.updatedAt = new Date().toISOString().slice(0, 10)
      layouts.value.push(parsed)
      persist()
      importModalOpen.value = false
      toast.success(
        `${config.singularLabel[0]!.toUpperCase()}${config.singularLabel.slice(1)} imported`,
        `Added "${parsed.name}" to your layouts.`,
      )
      return true
    } catch {
      toast.error('Could not parse JSON', 'Verify the JSON syntax and try again.')
      return false
    }
  }

  function saveActive() {
    if (!activeLayout.value) return
    activeLayout.value.updatedAt = new Date().toISOString().slice(0, 10)
    persist()
    toast.success(
      `${config.singularLabel[0]!.toUpperCase()}${config.singularLabel.slice(1)} saved`,
      `Changes to "${activeLayout.value.name}" have been saved.`,
    )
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
