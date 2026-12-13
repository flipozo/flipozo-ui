import type { ComputedRef, InjectionKey } from 'vue'

export type DrawerDirection = 'top' | 'bottom' | 'left' | 'right'

export const DRAWER_DIRECTION_KEY: InjectionKey<ComputedRef<DrawerDirection>> = Symbol(
  'admin-ui-drawer-direction',
)
