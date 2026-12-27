<script setup lang="ts">
import SettingsSection from './SettingsSection.vue'
import { useDraftField } from './useSettingsForm'
import { useId } from 'vue'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { FormField } from '@/components/admin'
import BrandingImageField from './BrandingImageField.vue'
import { rowClass } from './siteSettings'
import type {
  BrandingSettingsData,
  SaveBrandingSettingsPayload,
  BrandingAssetVariant,
} from './types'
const props = withDefaults(
  defineProps<{
    modelValue: BrandingSettingsData
    logoAccept?: string
    faviconAccept?: string
    brandNamePlaceholder?: string
    supportEmailPlaceholder?: string

    embedded?: boolean
    saveLabel?: string
    saving?: boolean
    errors?: Record<string, string>
  }>(),
  {
    logoAccept: 'image/*',
    faviconAccept: 'image/*,.ico',
    brandNamePlaceholder: 'Your Brand Name',
    supportEmailPlaceholder: 'support@example.com',

    saveLabel: 'Save',
    saving: false,
    errors: () => ({}),
  },
)
const emit = defineEmits<{
  save: [payload: SaveBrandingSettingsPayload]
  'upload-asset': [variant: BrandingAssetVariant, file: File]
  'remove-asset': [variant: BrandingAssetVariant]
}>()
const brandId = useId()
const emailId = useId()
const brandName = useDraftField(() => props.modelValue.brandName ?? '')
const supportEmail = useDraftField(() => props.modelValue.supportEmail ?? '')

function getPayload(): SaveBrandingSettingsPayload {
  return { brandName: brandName.value.trim(), supportEmail: supportEmail.value.trim() }
}
function acceptSaved(payload: SaveBrandingSettingsPayload) {
  if (brandName.value.trim() === payload.brandName) brandName.value = payload.brandName
  if (supportEmail.value.trim() === payload.supportEmail) supportEmail.value = payload.supportEmail
}
function submit() {
  const payload = getPayload()
  if (!payload) return
  emit('save', payload)
  return () => acceptSaved(payload)
}
defineExpose({ getPayload, acceptSaved })
</script>
<template>
  <SettingsSection
    :embedded="embedded"
    :saving="saving"
    :errors="errors"
    :save-label="saveLabel"
    :submit="submit"
  >
    <!-- Brand Name -->
    <div :class="rowClass">
      <div>
        <label :for="brandId" class="text-sm font-medium text-foreground">Brand Name</label>
        <p class="mt-0.5 text-xs text-muted-foreground">Enter the public name of your platform.</p>
      </div>
      <FormField :for-id="brandId" class="md:col-span-2" :error="errors.brandName">
        <template #default="{ id, invalid, describedBy }">
          <Input
            :id="id"
            v-model="brandName"
            :placeholder="brandNamePlaceholder"
            :invalid="invalid"
            :aria-describedby="describedBy"
          />
        </template>
      </FormField>
    </div>

    <Separator />

    <!-- Support Email -->
    <div :class="rowClass">
      <div>
        <label :for="emailId" class="text-sm font-medium text-foreground">Support Email</label>
        <p class="mt-0.5 text-xs text-muted-foreground">
          Public contact email displayed on your Contact page.
        </p>
      </div>
      <FormField :for-id="emailId" class="md:col-span-2" :error="errors.supportEmail">
        <template #default="{ id, invalid, describedBy }">
          <Input
            :id="id"
            v-model="supportEmail"
            type="email"
            :placeholder="supportEmailPlaceholder"
            :invalid="invalid"
            :aria-describedby="describedBy"
          />
        </template>
      </FormField>
    </div>

    <Separator />

    <BrandingImageField
      variant="light"
      :src="modelValue.logoUrl"
      :accept="logoAccept"
      :error="errors.logo"
      @upload="emit('upload-asset', 'light', $event)"
      @remove="emit('remove-asset', 'light')"
    />
    <Separator />
    <BrandingImageField
      variant="dark"
      :src="modelValue.logoDarkUrl"
      :accept="logoAccept"
      :error="errors.logoDark"
      @upload="emit('upload-asset', 'dark', $event)"
      @remove="emit('remove-asset', 'dark')"
    />
    <Separator />
    <BrandingImageField
      variant="favicon"
      :src="modelValue.faviconUrl"
      :accept="faviconAccept"
      :error="errors.favicon"
      @upload="emit('upload-asset', 'favicon', $event)"
      @remove="emit('remove-asset', 'favicon')"
    />
  </SettingsSection>
</template>
