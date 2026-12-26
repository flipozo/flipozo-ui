import { computed, ref, watch } from 'vue'
import type { MediaAsset, MediaKind, MediaFolder, MediaViewMode } from './types'

export function useMediaLibrary(
  assets: () => MediaAsset[],
  folders: () => string[] = () => [],
  records: () => MediaFolder[] = () => [],
) {
  const folderLabels = computed(() => new Map(records().map((f) => [f.id, f.name])))
  const folderOptions = computed(() => {
    const keys = new Set([
      ...folders(),
      ...folderLabels.value.keys(),
      ...assets().map((a) => a.folder),
    ])
    keys.delete('')
    return [...keys].sort((a, b) =>
      (folderLabels.value.get(a) ?? a).localeCompare(folderLabels.value.get(b) ?? b),
    )
  })
  // The select requires non-empty values. Reserve a separate value for the unfiltered view.
  const allFolders = computed(() => {
    const keys = new Set(folderOptions.value)
    let token = 'all'
    while (keys.has(token)) token = '_' + token
    return token
  })
  const folderList = computed(() => [allFolders.value, ...folderOptions.value])
  const folderFilter = ref<string | null>(null)
  const folderSelection = computed({
    get: () => folderFilter.value ?? allFolders.value,
    set: (value: string) => {
      folderFilter.value = value === allFolders.value ? null : value
    },
  })
  watch(folderOptions, (available) => {
    if (folderFilter.value !== null && !available.includes(folderFilter.value))
      folderFilter.value = null
  })
  const kindFilter = ref<MediaKind | 'all'>('all')

  const searchQuery = ref('')
  const viewMode = ref<MediaViewMode>('grid')
  const selectedIds = ref<string[]>([])

  const kindCounts = computed(() => {
    const counts: Record<MediaKind | 'all', number> = {
      all: assets().length,
      image: 0,
      audio: 0,
      document: 0,
      video: 0,
    }
    for (const asset of assets()) counts[asset.kind]++
    return counts
  })
  const filteredAssets = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return assets().filter((asset) => {
      if (kindFilter.value !== 'all' && asset.kind !== kindFilter.value) return false
      if (folderFilter.value !== null && asset.folder !== folderFilter.value) return false
      if (q) {
        const hay =
          `${asset.name} ${asset.title} ${folderLabels.value.get(asset.folder) ?? asset.folder} ${asset.alt}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  })

  watch(filteredAssets, (items) => {
    if (!selectedIds.value.length) return
    const visible = new Set(items.map((item) => item.id))
    selectedIds.value = selectedIds.value.filter((id) => visible.has(id))
  })
  function toggleSelect(id: string) {
    if (selectedIds.value.includes(id)) {
      selectedIds.value = selectedIds.value.filter((item) => item !== id)
    } else {
      selectedIds.value = [...selectedIds.value, id]
    }
  }

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      selectedIds.value = filteredAssets.value.map((a) => a.id)
    } else {
      selectedIds.value = []
    }
  }

  function clearFilters() {
    kindFilter.value = 'all'
    folderFilter.value = null
    searchQuery.value = ''
  }

  return {
    kindFilter,
    folderFilter,
    folderSelection,
    folderLabels,
    folderList,
    folderOptions,
    allFolders,
    searchQuery,
    viewMode,
    selectedIds,
    kindCounts,
    filteredAssets,
    toggleSelect,
    toggleSelectAll,
    clearFilters,
  }
}
