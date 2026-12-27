import { computed, inject } from 'vue'
import { ADMIN_UI_CONTEXT_KEY } from '@/types/config'

function supportedLocale(value?: string) {
  if (!value) return
  try {
    return Intl.DateTimeFormat.supportedLocalesOf(value)[0]
  } catch {
    // Invalid language tags should never prevent a dashboard from rendering.
    return undefined
  }
}

export function useAdminLocale(override: () => string | undefined) {
  const context = inject(ADMIN_UI_CONTEXT_KEY, null)
  return computed(
    () => supportedLocale(override()) ?? supportedLocale(context?.config.value.locale) ?? 'en-US',
  )
}
