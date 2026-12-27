<script setup lang="ts">
import SettingsSection from './SettingsSection.vue'
import { useDraftField } from './useSettingsForm'
import { computed, useId } from 'vue'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import { rowClass, choice, unavailable } from './siteSettings'
import type {
  ContentWidthChoice,
  ContentWidthSettingsData,
  SaveContentWidthSettingsPayload,
} from './types'
const props = withDefaults(
  defineProps<{
    modelValue: ContentWidthSettingsData
    contentWidthOptions?: ContentWidthChoice[]

    embedded?: boolean
    saveLabel?: string
    saving?: boolean
    errors?: Record<string, string>
  }>(),
  {
    contentWidthOptions: () => [
      { value: '1280px', label: '1280px' },
      { value: '1366px', label: '1366px (Default)' },
      { value: '1440px', label: '1440px' },
    ],

    saveLabel: 'Save',
    saving: false,
    errors: () => ({}),
  },
)
const emit = defineEmits<{
  save: [payload: SaveContentWidthSettingsPayload]
}>()
const optionsId = useId()
const containerWidth = useDraftField(() =>
  choice(
    props.modelValue.containerWidth,
    props.contentWidthOptions.map((c) => c.value),
    '1366px',
  ),
)

const validWidth = computed(() =>
  props.contentWidthOptions.some((o) => o.value === containerWidth.value),
)

function getPayload(): SaveContentWidthSettingsPayload | undefined {
  if (!validWidth.value) return
  return { containerWidth: containerWidth.value }
}
function submit() {
  const payload = getPayload()
  if (!payload) return
  emit('save', payload)
}
defineExpose({ getPayload })
</script>
<template>
  <SettingsSection
    :embedded="embedded"
    :saving="saving"
    :errors="errors"
    :save-label="saveLabel"
    :submit="submit"
  >
    <!-- Content width -->
    <div :class="rowClass">
      <div>
        <p class="text-sm font-medium text-foreground">Content width</p>
        <p class="mt-0.5 text-xs text-muted-foreground">
          Maximum width applied to storefront containers.
        </p>
      </div>
      <RadioGroup
        v-model="containerWidth"
        :aria-invalid="!validWidth"
        :aria-describedby="!validWidth ? optionsId + '-width' : undefined"
        aria-label="Content width"
        class="flex flex-wrap items-center gap-6 md:col-span-2"
      >
        <label
          v-for="option in contentWidthOptions"
          :key="option.value"
          class="flex cursor-pointer items-center gap-2 text-sm text-foreground"
        >
          <RadioGroupItem :value="option.value" />
          {{ option.label }}
        </label>
      </RadioGroup>
      <p
        v-if="!validWidth"
        :id="optionsId + '-width'"
        role="alert"
        class="text-xs text-destructive md:col-start-2 md:col-span-2"
      >
        {{ unavailable(containerWidth, 'content width') }}
      </p>
    </div>
  </SettingsSection>
</template>
