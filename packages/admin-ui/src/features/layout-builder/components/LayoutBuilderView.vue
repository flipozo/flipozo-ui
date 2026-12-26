<script setup lang="ts">
import {
  ArrowLeft,
  Download,
  Monitor,
  PanelBottom,
  PanelTop,
  Save,
  Settings,
  Smartphone,
  Star,
} from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import type { BuilderConfig } from '../types'
import { useLayoutBuilder } from '../composables/useLayoutBuilder'
import LayoutListView from './LayoutListView.vue'
import LayoutCanvas from './LayoutCanvas.vue'
import AddElementDialog from './AddElementDialog.vue'
import ElementSettingsDialog from './ElementSettingsDialog.vue'
import RowSettingsDialog from './RowSettingsDialog.vue'
import ImportLayoutDialog from './ImportLayoutDialog.vue'
import HeaderPreview from './HeaderPreview.vue'
import FooterPreview from './FooterPreview.vue'

const props = defineProps<{
  config: BuilderConfig
}>()

const b = useLayoutBuilder(props.config)
function setImportOpen(open: boolean) {
  if (b.saving.value) return
  b.saveError.value = ''
  b.importModalOpen.value = open
}
</script>

<template>
  <p v-if="b.loading.value" role="status">Loading layouts…</p>
  <div v-else-if="b.loadError.value" role="alert">
    {{ b.loadError.value }}
    <Button variant="outline" @click="b.retryLoad">Retry</Button>
  </div>
  <template v-else>
    <p v-if="b.saving.value" role="status">Saving layouts…</p>
    <p v-else-if="b.saveError.value && !b.importModalOpen.value" role="alert">
      {{ b.saveError.value }}
    </p>
    <!-- LIST VIEW -->
    <LayoutListView
      v-if="b.mode.value === 'list'"
      :inert="b.saving.value"
      :title="config.title"
      :singular-label="config.singularLabel"
      :layouts="b.filteredLayouts.value"
      :search-query="b.searchQuery.value"
      @update:search-query="b.searchQuery.value = $event"
      @import="setImportOpen(true)"
      @add="b.addNewLayout"
      @edit="b.openEditor"
      @set-default="b.setAsDefault"
      @duplicate="b.duplicateLayout"
      @export="b.exportJson"
      @delete="b.deleteLayout"
    />

    <!-- EDITOR VIEW (BACKEND & FRONTEND) -->
    <div v-else-if="b.activeLayout.value" :inert="b.saving.value" class="space-y-4">
      <!-- Top Editor Bar -->
      <div
        class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3"
      >
        <div class="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to list"
            @click="b.mode.value = 'list'"
          >
            <ArrowLeft class="size-4" aria-hidden="true" />
          </Button>
          <Input
            v-model="b.activeLayout.value.name"
            class="h-9 w-64 font-medium"
            aria-label="Layout name"
          />
        </div>

        <Button variant="outline" @click="b.setAsDefault(b.activeLayout.value.id)">
          <Star
            :class="[
              'size-4',
              b.activeLayout.value.isDefault
                ? 'fill-amber-400 text-amber-400'
                : 'text-muted-foreground',
            ]"
            aria-hidden="true"
          />
          Default {{ config.singularLabel }}
        </Button>
      </div>

      <!-- Frontend Live Preview (iframe OR built-in) -->
      <Card v-if="b.mode.value === 'frontend'" class="overflow-hidden">
        <div v-if="b.previewUrl.value.trim()" class="bg-background">
          <iframe
            :ref="(el) => (b.iframeRef.value = el as HTMLIFrameElement | null)"
            :src="b.previewUrl.value"
            :title="`Storefront ${config.singularLabel} live preview`"
            class="h-[320px] w-full border-0"
            @load="b.postSchemaToIframe"
          />
        </div>
        <HeaderPreview
          v-else-if="config.kind === 'header'"
          :rows="b.activeRows.value"
          :device="b.device.value"
          :catalog="config.catalog"
          @edit-element="b.openConfigureElement"
        />
        <FooterPreview
          v-else
          :rows="b.activeRows.value"
          :device="b.device.value"
          :catalog="config.catalog"
          @edit-element="b.openConfigureElement"
        />
      </Card>

      <!-- Device & Settings Controls -->
      <div class="flex flex-wrap items-center gap-2">
        <div class="inline-flex overflow-hidden rounded-lg border border-border bg-card">
          <button
            type="button"
            :class="[
              'inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer',
              b.device.value === 'desktop'
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground hover:bg-muted',
            ]"
            @click="b.device.value = 'desktop'"
          >
            <Monitor class="size-3.5" aria-hidden="true" />
            Desktop
          </button>
          <button
            type="button"
            :class="[
              'inline-flex items-center gap-1.5 border-l border-border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer',
              b.device.value === 'mobile'
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground hover:bg-muted',
            ]"
            @click="b.device.value = 'mobile'"
          >
            <Smartphone class="size-3.5" aria-hidden="true" />
            Mobile
          </button>
        </div>

        <Button variant="outline" @click="b.settingsModalOpen.value = true">
          <Settings class="size-4" aria-hidden="true" />
          Settings
        </Button>
      </div>

      <!-- Structural Row Canvas -->
      <LayoutCanvas
        :rows="b.activeRows.value"
        :catalog="config.catalog"
        :vertical-slots="config.kind === 'footer'"
        @open-row-settings="b.openRowSettings"
        @open-add-modal="b.openAddModal"
        @edit-element="b.openConfigureElement"
        @duplicate-element="b.duplicateElement"
        @delete-element="b.deleteElement"
        @move-element="b.moveElement"
      />

      <!-- Bottom Action Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <Button shortcut="⌘S" :loading="b.saving.value" @click="b.saveActive">
            <Save class="size-4" aria-hidden="true" />
            Save {{ config.singularLabel }}
          </Button>
          <Button
            variant="outline"
            @click="b.mode.value = b.mode.value === 'frontend' ? 'backend' : 'frontend'"
          >
            <component
              :is="config.kind === 'header' ? PanelTop : PanelBottom"
              class="size-4"
              aria-hidden="true"
            />
            {{ b.mode.value === 'frontend' ? 'Backend editor' : 'Frontend editor' }}
          </Button>
          <Button variant="outline" @click="b.exportJson(b.activeLayout.value)">
            <Download class="size-4" aria-hidden="true" />
            Export
          </Button>
        </div>

        <div v-if="b.mode.value === 'frontend'" class="w-full max-w-xs">
          <Input
            v-model="b.previewUrl.value"
            placeholder="Optional iframe URL (https://...)"
            class="h-9 text-xs"
            aria-label="Storefront preview URL"
          />
        </div>
      </div>
    </div>
  </template>
  <!-- Shared Modals -->
  <AddElementDialog
    v-model:open="b.addModalOpen.value"
    :catalog="config.catalog"
    @select="b.insertElement"
  />

  <ElementSettingsDialog
    v-model:open="b.configModalOpen.value"
    :element="b.editingElement.value"
    :definition="b.editingElementDef.value"
    :show-sticky-tab="config.kind === 'header'"
    @update-setting="b.updateElementSetting"
  />

  <RowSettingsDialog
    v-model:open="b.rowModalOpen.value"
    :row="b.editingRow.value"
    @update-row="b.updateEditingRow"
  />

  <Dialog v-model:open="b.settingsModalOpen.value">
    <DialogContent class="max-w-md">
      <DialogHeader>
        <DialogTitle
          >{{ config.singularLabel[0]!.toUpperCase()
          }}{{ config.singularLabel.slice(1) }} settings</DialogTitle
        >
      </DialogHeader>
      <div v-if="b.activeLayout.value" class="space-y-4">
        <div
          v-for="(label, key) in config.settingLabels"
          :key="key"
          class="flex items-center justify-between"
        >
          <span class="text-sm font-medium text-foreground">{{ label }}</span>
          <Switch v-model="b.activeLayout.value.settings[key] as boolean" />
        </div>
      </div>
      <DialogFooter>
        <Button @click="b.settingsModalOpen.value = false">Done</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <ImportLayoutDialog
    :open="b.importModalOpen.value"
    :saving="b.saving.value"
    :error="b.saveError.value"
    :singular-label="config.singularLabel"
    @update:open="setImportOpen"
    @import="b.importJson"
  />
</template>
