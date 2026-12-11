<script setup lang="ts">
import { computed, onBeforeUnmount, provide } from 'vue'
import { ADMIN_UI_CONTEXT_KEY, type AdminUiConfig, type AdminUiContext } from '@/types/config'
import { createSidebarState } from '@/composables/useSidebar'
import { createToastState } from '@/composables/useToast'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toast'

const props = defineProps<{
  config: AdminUiConfig
}>()

const configRef = computed(() => props.config)
const storageKeyRef = computed(() => props.config.storageKey || 'admin-ui')

const sidebar = createSidebarState(storageKeyRef)
const toast = createToastState()

const context: AdminUiContext = {
  config: configRef,
  sidebar,
  toast,
}

provide(ADMIN_UI_CONTEXT_KEY, context)

onBeforeUnmount(() => {
  toast.clear()
})
</script>

<template>
  <TooltipProvider>
    <slot />
    <Toaster />
  </TooltipProvider>
</template>
