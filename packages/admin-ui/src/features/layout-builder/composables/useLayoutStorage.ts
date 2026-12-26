import { onScopeDispose, ref } from 'vue'
import { parseBuilderLayouts } from '../layoutSchema'
import type { BuilderStorage, BuilderLayout, BuilderConfig } from '../types'

const browserStorage: BuilderStorage = {
  load(key) {
    if (typeof window === 'undefined') return null
    const raw = window.localStorage.getItem(key)
    if (raw === null) return null
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) throw new Error('Invalid stored collection.')
    return data
  },
  save(key, layouts) {
    window.localStorage.setItem(key, JSON.stringify(layouts))
  },
}

export function useLayoutStorage(config: BuilderConfig) {
  const { storageKey, storage = browserStorage } = config
  const layouts = ref<BuilderLayout[]>([])
  const activeLayoutId = ref('')
  const loading = ref(false)
  const saving = ref(false)
  const loadError = ref('')
  const saveError = ref('')
  let disposed = false
  onScopeDispose(() => {
    disposed = true
  })

  function loaded(data: unknown) {
    if (disposed) return
    const initial =
      data === null || (Array.isArray(data) && data.length === 0)
        ? [config.createDefaultLayout()]
        : data
    const next = parseBuilderLayouts(initial, config)
    layouts.value = next
    activeLayoutId.value = next[0]!.id
    loading.value = false
  }

  function failedLoad() {
    loading.value = false
    loadError.value = 'Could not load valid layouts. Check your storage or saved data, then retry.'
  }

  function retryLoad() {
    if (loading.value || saving.value || layouts.value.length || disposed) return
    loadError.value = ''
    loading.value = true
    try {
      const source = storage.load(storageKey)
      if (
        source &&
        typeof source === 'object' &&
        'then' in source &&
        typeof source.then === 'function'
      ) {
        return Promise.resolve(source).then(loaded).catch(failedLoad)
      }
      loaded(source)
    } catch {
      failedLoad()
    }
  }
  void retryLoad()

  // Keep browser writes synchronous. Send detached snapshots to asynchronous adapters.
  function persist(next: BuilderLayout[], commit: () => void): boolean | Promise<boolean> {
    if (loading.value || loadError.value || saving.value || disposed) return false
    saving.value = true
    saveError.value = ''
    function failed(
      message = 'Could not save layouts. Your changes have not been saved. Please retry.',
    ) {
      saving.value = false
      saveError.value = message
      return false
    }
    function saved() {
      saving.value = false
      if (disposed) return false
      commit()
      return true
    }
    let snapshot: BuilderLayout[]
    try {
      snapshot = parseBuilderLayouts(next, config)
    } catch (error) {
      return failed(error instanceof Error ? error.message : 'Invalid layout.')
    }
    let result: void | Promise<void>
    try {
      result = storage.save(storageKey, snapshot)
    } catch {
      return failed()
    }
    return result ? Promise.resolve(result).then(saved, () => failed()) : saved()
  }
  return { layouts, activeLayoutId, loading, saving, loadError, saveError, retryLoad, persist }
}
