<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Upload } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FormField } from '@/components/admin'
import type {
  BrandingAssetVariant,
  ContentWidthChoice,
  ContentWidthOption,
  CurrencyFormatMode,
  CurrencyFormatOption,
  CurrencyOption,
  SiteSettingsData,
  NumberFormatMode,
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
    currencies: () => [
      { code: 'USD', name: 'US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Euro', symbol: '€' },
      { code: 'GBP', name: 'British Pound', symbol: '£' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
      { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
    ],
    contentWidthOptions: () => [
      { value: '1280px', label: '1280px' },
      { value: '1366px', label: '1366px (Default)' },
      { value: '1440px', label: '1440px' },
    ],
    logoAccept: 'image/*',
    faviconAccept: 'image/*,.ico',
    brandNamePlaceholder: 'Your Brand Name',
    supportEmailPlaceholder: 'support@example.com',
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

const rowClass = 'grid gap-3 md:grid-cols-3 md:items-center md:gap-4'

const brandName = ref('')
const supportEmail = ref('')
const checkoutCurrency = ref('USD')
const numberFormat = ref<NumberFormatMode>('comma_dot')
const currencyFormat = ref<CurrencyFormatMode>('symbol_before')
const containerWidth = ref<ContentWidthOption>('1366px')

const lightInputRef = ref<HTMLInputElement | null>(null)
const darkInputRef = ref<HTMLInputElement | null>(null)
const faviconInputRef = ref<HTMLInputElement | null>(null)

function syncFromProps(data: SiteSettingsData) {
  brandName.value = data.brandName ?? ''
  supportEmail.value = data.supportEmail ?? ''
  checkoutCurrency.value = data.checkoutCurrency ?? 'USD'
  numberFormat.value = data.numberFormat ?? 'comma_dot'
  currencyFormat.value = data.currencyFormat ?? 'symbol_before'
  containerWidth.value = data.containerWidth ?? '1366px'
}

watch(
  () => props.modelValue,
  (next) => {
    syncFromProps(next)
  },
  { immediate: true, deep: true },
)

const selectedCurrency = computed(() =>
  props.currencies.find((c) => c.code === checkoutCurrency.value),
)

const computedFormatOptions = computed<CurrencyFormatOption[]>(() => {
  if (props.currencyFormatOptions?.length) return props.currencyFormatOptions
  const code = checkoutCurrency.value || 'USD'
  const sym = selectedCurrency.value?.symbol ?? code
  const sample = numberFormat.value === 'dot_comma' ? '100,00' : '100.00'
  return [
    { value: 'symbol_before', label: `${sym}${sample} (Symbol before)` },
    { value: 'symbol_after', label: `${sample}${sym} (Symbol after)` },
    { value: 'code_before', label: `${code} ${sample} (Code before)` },
    { value: 'code_after', label: `${sample} ${code} (Code after)` },
  ]
})

function onAssetSelected(variant: BrandingAssetVariant, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  emit('upload-asset', variant, file)
  input.value = ''
}

function handleSave() {
  emit('save', {
    brandName: brandName.value.trim(),
    supportEmail: supportEmail.value.trim(),
    checkoutCurrency: checkoutCurrency.value,
    numberFormat: numberFormat.value,
    currencyFormat: currencyFormat.value,
    containerWidth: containerWidth.value,
  })
}

defineExpose({ save: handleSave })
</script>

<template>
  <form class="space-y-4" @submit.prevent="handleSave">
    <div v-if="showTopActions || $slots.actions" class="flex justify-end">
      <slot name="actions" :saving="saving" :save="handleSave">
        <Button type="button" size="sm" shortcut="⌘S" :loading="saving" @click="handleSave">
          {{ saveLabel }}
        </Button>
      </slot>
    </div>

    <Card>
      <CardContent class="flex flex-col gap-4 p-5">
        <!-- Brand Name -->
        <div :class="rowClass">
          <div>
            <p class="text-sm font-medium text-foreground">Brand Name</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              Enter the public name of your platform.
            </p>
          </div>
          <FormField class="md:col-span-2" :error="errors.brandName">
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
            <p class="text-sm font-medium text-foreground">Support Email</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              Public contact email displayed on your Contact page.
            </p>
          </div>
          <FormField class="md:col-span-2" :error="errors.supportEmail">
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

        <!-- Site Logo (Light Background) -->
        <div :class="rowClass">
          <div>
            <p class="text-sm font-medium text-foreground">Site Logo (Light Background)</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              Used on light admin, app &amp; auth pages. Recommended width: 512px minimum.
            </p>
          </div>
          <div class="space-y-1.5 md:col-span-2">
            <input
              ref="lightInputRef"
              type="file"
              :accept="logoAccept"
              class="hidden"
              @change="onAssetSelected('light', $event)"
            />
            <div v-if="modelValue.logoUrl" class="flex items-center gap-3">
              <div
                class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1.5"
              >
                <img
                  :src="modelValue.logoUrl"
                  alt="Site logo (light background)"
                  class="max-h-full max-w-full object-contain"
                />
              </div>
              <button
                type="button"
                class="cursor-pointer text-sm font-medium text-destructive underline underline-offset-4 hover:opacity-80"
                @click="emit('remove-asset', 'light')"
              >
                Remove
              </button>
            </div>
            <Button
              v-else
              type="button"
              variant="outline"
              class="border-dashed"
              @click="lightInputRef?.click()"
            >
              <Upload class="size-4" aria-hidden="true" />
              Add Media
            </Button>
            <p v-if="errors.logo" role="alert" class="text-xs text-destructive">
              {{ errors.logo }}
            </p>
          </div>
        </div>

        <Separator />

        <!-- Site Logo (Dark Background) -->
        <div :class="rowClass">
          <div>
            <p class="text-sm font-medium text-foreground">Site Logo (Dark Background)</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              Used on the dark landing header &amp; footer. Falls back to the light logo if empty.
            </p>
          </div>
          <div class="space-y-1.5 md:col-span-2">
            <input
              ref="darkInputRef"
              type="file"
              :accept="logoAccept"
              class="hidden"
              @change="onAssetSelected('dark', $event)"
            />
            <div v-if="modelValue.logoDarkUrl" class="flex items-center gap-3">
              <div
                class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 p-1.5"
              >
                <img
                  :src="modelValue.logoDarkUrl"
                  alt="Site logo (dark background)"
                  class="max-h-full max-w-full object-contain"
                />
              </div>
              <button
                type="button"
                class="cursor-pointer text-sm font-medium text-destructive underline underline-offset-4 hover:opacity-80"
                @click="emit('remove-asset', 'dark')"
              >
                Remove
              </button>
            </div>
            <Button
              v-else
              type="button"
              variant="outline"
              class="border-dashed"
              @click="darkInputRef?.click()"
            >
              <Upload class="size-4" aria-hidden="true" />
              Add Media
            </Button>
            <p v-if="errors.logoDark" role="alert" class="text-xs text-destructive">
              {{ errors.logoDark }}
            </p>
          </div>
        </div>

        <Separator />

        <!-- Favicon -->
        <div :class="rowClass">
          <div>
            <p class="text-sm font-medium text-foreground">Favicon</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              Shown in browser tabs and bookmarks. Recommended: 32×32 or 64×64 PNG, SVG, or ICO.
            </p>
          </div>
          <div class="space-y-1.5 md:col-span-2">
            <input
              ref="faviconInputRef"
              type="file"
              :accept="faviconAccept"
              class="hidden"
              @change="onAssetSelected('favicon', $event)"
            />
            <div v-if="modelValue.faviconUrl" class="flex items-center gap-3">
              <div
                class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-2"
              >
                <img
                  :src="modelValue.faviconUrl"
                  alt="Favicon"
                  class="size-8 object-contain"
                />
              </div>
              <button
                type="button"
                class="cursor-pointer text-sm font-medium text-destructive underline underline-offset-4 hover:opacity-80"
                @click="emit('remove-asset', 'favicon')"
              >
                Remove
              </button>
            </div>
            <Button
              v-else
              type="button"
              variant="outline"
              class="border-dashed"
              @click="faviconInputRef?.click()"
            >
              <Upload class="size-4" aria-hidden="true" />
              Add Media
            </Button>
            <p v-if="errors.favicon" role="alert" class="text-xs text-destructive">
              {{ errors.favicon }}
            </p>
          </div>
        </div>

        <Separator />

        <!-- Checkout Currency -->
        <div :class="rowClass">
          <div>
            <p class="text-sm font-medium text-foreground">Checkout Currency</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              Select the primary currency for your store.
            </p>
          </div>
          <Select v-model="checkoutCurrency">
            <SelectTrigger aria-label="Checkout Currency" class="w-full md:col-span-2">
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent class="max-h-72 overflow-y-auto">
              <SelectItem v-for="currency in currencies" :key="currency.code" :value="currency.code">
                {{ currency.code }} — {{ currency.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator />

        <!-- Number Format -->
        <div :class="rowClass">
          <div>
            <p class="text-sm font-medium text-foreground">Number Format</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              Select the character used to separate thousands or decimals in prices.
            </p>
          </div>
          <RadioGroup
            v-model="numberFormat"
            aria-label="Number Format"
            class="flex flex-wrap items-center gap-6 md:col-span-2"
          >
            <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <RadioGroupItem value="comma_dot" />
              Comma &amp; Dot (eg 10,000.00)
            </label>
            <label class="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <RadioGroupItem value="dot_comma" />
              Dot &amp; Comma (eg 10.000,00)
            </label>
          </RadioGroup>
        </div>

        <Separator />

        <!-- Currency Formatting -->
        <div :class="rowClass">
          <div>
            <p class="text-sm font-medium text-foreground">Currency Formatting</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              Select how the currency should be formatted.
            </p>
          </div>
          <Select v-model="currencyFormat">
            <SelectTrigger aria-label="Currency Formatting" class="w-full md:col-span-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="option in computedFormatOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator />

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
        </div>
      </CardContent>
    </Card>

    <div class="flex justify-end">
      <Button type="submit" shortcut="⌘S" :loading="saving">{{ saveLabel }}</Button>
    </div>
  </form>
</template>
