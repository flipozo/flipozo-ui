<script setup lang="ts">
import { ref } from 'vue'
import { useSettingsForm } from './useSettingsForm'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import BrandingSettings from './BrandingSettings.vue'
import StoreFormattingSettings from './StoreFormattingSettings.vue'
import ContentWidthSettings from './ContentWidthSettings.vue'
import type {
  BrandingAssetVariant,
  ContentWidthChoice,
  CurrencyFormatOption,
  CurrencyOption,
  SiteSettingsData,
  SaveSiteSettingsPayload,
} from './types'

const props = withDefaults(
  defineProps<{
    modelValue: SiteSettingsData
    currencies?: CurrencyOption[]
    currencyFormatOptions?: CurrencyFormatOption[]
    contentWidthOptions?: ContentWidthChoice[]
    logoAccept?: string
    faviconAccept?: string
    brandNamePlaceholder?: string
    supportEmailPlaceholder?: string
    saveLabel?: string
    showTopActions?: boolean
    saving?: boolean
    errors?: Record<string, string>
  }>(),
  {
    saveLabel: 'Save',
    showTopActions: true,
    saving: false,
    errors: () => ({}),
  },
)

const emit = defineEmits<{
  save: [payload: SaveSiteSettingsPayload]
  'upload-asset': [variant: BrandingAssetVariant, file: File]
  'remove-asset': [variant: BrandingAssetVariant]
}>()

defineSlots<{
  actions?: (props: { saving: boolean; save: () => void }) => unknown
}>()

const branding = ref<InstanceType<typeof BrandingSettings>>()
const formatting = ref<InstanceType<typeof StoreFormattingSettings>>()
const width = ref<InstanceType<typeof ContentWidthSettings>>()
function handleSave() {
  const brand = branding.value?.getPayload()
  const store = formatting.value?.getPayload()
  const layout = width.value?.getPayload()
  if (!brand || !store || !layout) return
  emit('save', { ...brand, ...store, ...layout })
  return () => branding.value?.acceptSaved(brand)
}
const { form, save, handleSubmit } = useSettingsForm(props, handleSave)
defineExpose({ save })
</script>

<template>
  <form ref="form" class="space-y-4" @submit.prevent="handleSubmit">
    <div v-if="showTopActions || $slots.actions" class="flex justify-end">
      <slot name="actions" :saving="saving" :save="save">
        <Button type="button" size="sm" shortcut="⌘S" :loading="saving" @click="save">
          {{ saveLabel }}
        </Button>
      </slot>
    </div>

    <Card>
      <CardContent class="flex flex-col gap-4 p-5">
        <BrandingSettings
          ref="branding"
          embedded
          :model-value="modelValue"
          :errors="errors"
          :logo-accept="logoAccept"
          :favicon-accept="faviconAccept"
          :brand-name-placeholder="brandNamePlaceholder"
          :support-email-placeholder="supportEmailPlaceholder"
          @upload-asset="(variant, file) => emit('upload-asset', variant, file)"
          @remove-asset="emit('remove-asset', $event)"
        />
        <Separator />
        <StoreFormattingSettings
          ref="formatting"
          embedded
          :model-value="modelValue"
          :currencies="currencies"
          :currency-format-options="currencyFormatOptions"
          :errors="errors"
        />
        <Separator />
        <ContentWidthSettings
          ref="width"
          embedded
          :model-value="modelValue"
          :content-width-options="contentWidthOptions"
          :errors="errors"
        />
      </CardContent>
    </Card>

    <div class="flex justify-end">
      <Button type="submit" shortcut="⌘S" :loading="saving">{{ saveLabel }}</Button>
    </div>
  </form>
</template>
