import {
  computed,
  getCurrentScope,
  onScopeDispose,
  ref,
  toValue,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import type { MediaAsset, MediaFolder, MediaLibraryServer, MediaMetadata } from './types'
import { useMediaLibrary } from './useMediaLibrary'

export interface MediaOperationsOptions {
  folders?: Ref<string[]>
  folderRecords?: Ref<MediaFolder[]>
  server?: MaybeRefOrGetter<MediaLibraryServer | undefined>
  /** Local mode only. Server adapters own persistence when configured. */
  onDeleteAssets?: (ids: string[]) => void
  onCreateFolder?: (name: string) => void
}

export function useMediaOperations(
  assets: Ref<MediaAsset[]>,
  options: MediaOperationsOptions = {},
) {
  const folders = options.folders ?? ref<string[]>([])
  const folderRecords = options.folderRecords ?? ref<MediaFolder[]>([])
  const library = useMediaLibrary(
    () => assets.value,
    () => folders.value,
    () => folderRecords.value,
  )
  const adapter = computed(() => toValue(options.server))
  const pending = ref<'save' | 'delete' | 'create' | null>(null)
  const saveError = ref('')
  const deleteError = ref('')
  const folderError = ref('')
  let disposed = false
  if (getCurrentScope())
    onScopeDispose(() => {
      disposed = true
    })

  // Never commit a late response into a different library.
  function isCurrent(server: MediaLibraryServer | undefined) {
    return !disposed && adapter.value === server
  }

  async function saveAsset(id: string, patch: Partial<MediaMetadata>) {
    if (disposed || pending.value) return null
    const asset = assets.value.find((item) => item.id === id)
    if (!asset) return null
    const server = adapter.value
    pending.value = 'save'
    saveError.value = ''
    try {
      const saved = server ? await server.save(id, patch) : { ...asset, ...patch }
      if (!isCurrent(server) || !assets.value.some((item) => item.id === id)) return null
      if (saved.id !== id) throw new Error('Mismatched media asset ID')
      assets.value = assets.value.map((item) => (item.id === id ? saved : item))
      return saved
    } catch {
      if (isCurrent(server)) saveError.value = 'Could not save the changes. Please try again.'
      return null
    } finally {
      pending.value = null
    }
  }

  async function deleteAssets(ids: readonly string[]) {
    if (disposed || pending.value) return null
    const available = new Set(assets.value.map((item) => item.id))
    const targets = new Set(ids.filter((id) => available.has(id)))
    if (!targets.size) return null
    const server = adapter.value
    pending.value = 'delete'
    deleteError.value = ''
    try {
      if (server) await server.delete([...targets])
      if (!isCurrent(server)) return null
      assets.value = assets.value.filter((item) => !targets.has(item.id))
      library.selectedIds.value = library.selectedIds.value.filter((id) => !targets.has(id))
      if (!server) options.onDeleteAssets?.([...targets])
      return [...targets]
    } catch {
      if (isCurrent(server))
        deleteError.value = 'Could not delete the selected files. Please try again.'
      return null
    } finally {
      pending.value = null
    }
  }

  async function createFolder(input: string) {
    if (disposed || pending.value) return null
    const name = input.trim()
    if (!name) {
      folderError.value = 'Folder name is required.'
      return null
    }
    if (
      library.folderOptions.value.some(
        (id) => (library.folderLabels.value.get(id) ?? id).toLowerCase() === name.toLowerCase(),
      )
    ) {
      folderError.value = 'A folder with this name already exists.'
      return null
    }
    const server = adapter.value
    pending.value = 'create'
    folderError.value = ''
    try {
      const folder = server ? await server.createFolder(name) : { id: name, name }
      if (!isCurrent(server)) return null
      if (server) {
        if (!folder.id) throw new Error('Missing media folder ID')
        folderRecords.value = [...folderRecords.value.filter((f) => f.id !== folder.id), folder]
      } else {
        folders.value = [...folders.value, name]
        options.onCreateFolder?.(name)
      }
      library.folderFilter.value = folder.id
      return folder
    } catch {
      if (isCurrent(server)) folderError.value = 'Could not create this folder. Please try again.'
      return null
    } finally {
      pending.value = null
    }
  }
  return {
    ...library,
    folders,
    folderRecords,
    pending,
    saveError,
    deleteError,
    folderError,
    saveAsset,
    deleteAssets,
    createFolder,
  }
}
