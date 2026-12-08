import { inject } from 'vue'
import { ADMIN_UI_CONTEXT_KEY, type AdminUiContext } from '@/types/config'

export function useAdminUi(): AdminUiContext {
  const ctx = inject(ADMIN_UI_CONTEXT_KEY, null)
  if (!ctx) {
    throw new Error('useAdminUi() must be used inside an <AdminUiProvider>.')
  }
  return ctx
}
