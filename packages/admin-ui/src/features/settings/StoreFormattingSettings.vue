<script setup lang="ts">
import SettingsSection from './SettingsSection.vue'
import { useDraftField } from './useSettingsForm'
import { computed, useId } from 'vue'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { rowClass, choice, unavailable } from './siteSettings'
import type {
  CurrencyOption,
  CurrencyFormatOption,
  StoreFormattingSettingsData,
  SaveStoreFormattingSettingsPayload,
} from './types'
const props = withDefaults(
  defineProps<{
    modelValue: StoreFormattingSettingsData
    currencies?: CurrencyOption[]
    currencyFormatOptions?: CurrencyFormatOption[]

    embedded?: boolean
    saveLabel?: string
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

    saveLabel: 'Save',
    saving: false,
    errors: () => ({}),
  },
)
const emit = defineEmits<{
  save: [payload: SaveStoreFormattingSettingsPayload]
}>()
const optionsId = useId()
const numberFormat = useDraftField(() => props.modelValue.numberFormat ?? 'comma_dot')

const checkoutCurrency = useDraftField(() =>
  choice(
    props.modelValue.checkoutCurrency,
    props.currencies.map((c) => c.code),
    'USD',
  ),
)
const selectedCurrency = computed(() =>
  props.currencies.find((c) => c.code === checkoutCurrency.value),
)

const computedFormatOptions = computed<CurrencyFormatOption[]>(() => {
  if (props.currencyFormatOptions) return props.currencyFormatOptions
  const code = checkoutCurrency.value
  const sym = selectedCurrency.value?.symbol ?? code
  const sample = numberFormat.value === 'dot_comma' ? '100,00' : '100.00'
  return [
    { value: 'symbol_before', label: `${sym}${sample} (Symbol before)` },
    { value: 'symbol_after', label: `${sample}${sym} (Symbol after)` },
    { value: 'code_before', label: `${code} ${sample} (Code before)` },
    { value: 'code_after', label: `${sample} ${code} (Code after)` },
  ]
})

const currencyFormat = useDraftField(() =>
  choice(
    props.modelValue.currencyFormat,
    computedFormatOptions.value.map((c) => c.value),
    'symbol_before',
  ),
)
const selectedFormat = computed(() =>
  computedFormatOptions.value.find((o) => o.value === currencyFormat.value),
)

function getPayload(): SaveStoreFormattingSettingsPayload | undefined {
  if (!selectedCurrency.value || !selectedFormat.value) return
  return {
    checkoutCurrency: checkoutCurrency.value,
    numberFormat: numberFormat.value,
    currencyFormat: selectedFormat.value.value,
  }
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
    <!-- Checkout Currency -->
    <div :class="rowClass">
      <div>
        <p class="text-sm font-medium text-foreground">Checkout Currency</p>
        <p class="mt-0.5 text-xs text-muted-foreground">
          Select the primary currency for your store.
        </p>
      </div>
      <Select v-model="checkoutCurrency">
        <SelectTrigger
          :aria-invalid="!selectedCurrency"
          :aria-describedby="!selectedCurrency ? optionsId + '-currency' : undefined"
          aria-label="Checkout Currency"
          class="w-full md:col-span-2"
        >
          <SelectValue placeholder="Select currency" />
        </SelectTrigger>
        <SelectContent class="max-h-72 overflow-y-auto">
          <SelectItem v-for="currency in currencies" :key="currency.code" :value="currency.code">
            {{ currency.code }} — {{ currency.name }}
          </SelectItem>
        </SelectContent>
      </Select>
      <p
        v-if="!selectedCurrency"
        :id="optionsId + '-currency'"
        role="alert"
        class="text-xs text-destructive md:col-start-2 md:col-span-2"
      >
        {{ unavailable(checkoutCurrency, 'currency') }}
      </p>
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
        <SelectTrigger
          :aria-invalid="!selectedFormat"
          :aria-describedby="!selectedFormat ? optionsId + '-format' : undefined"
          aria-label="Currency Formatting"
          class="w-full md:col-span-2"
        >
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
      <p
        v-if="!selectedFormat"
        :id="optionsId + '-format'"
        role="alert"
        class="text-xs text-destructive md:col-start-2 md:col-span-2"
      >
        {{ unavailable(currencyFormat, 'currency format') }}
      </p>
    </div>
  </SettingsSection>
</template>
