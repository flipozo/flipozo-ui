import { nextTick, onBeforeUnmount, watch } from 'vue'

// Only the control that created an object URL may revoke it.
export function usePreviewUrls(current: () => (string | undefined)[]) {
  const owned = new Set<string>()
  function createPreview(file: File) {
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return undefined
    const url = URL.createObjectURL(file)
    owned.add(url)
    return url
  }
  function releaseUnused(urls: (string | undefined)[]) {
    const retained = new Set(urls)
    for (const url of owned) {
      if (retained.has(url)) continue
      URL.revokeObjectURL(url)
      owned.delete(url)
    }
  }
  watch(current, releaseUnused, { flush: 'post' })
  onBeforeUnmount(() => releaseUnused([]))
  // Also handle a parent that ignores an emitted update without changing its model.
  function reconcile() {
    void nextTick(() => releaseUnused(current()))
  }
  return { createPreview, reconcile }
}
