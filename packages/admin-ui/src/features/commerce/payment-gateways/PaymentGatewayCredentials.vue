<script setup lang="ts">
import { useSettingsForm } from '../../settings/useSettingsForm'
import { computed, ref, watch } from 'vue'
import { Eye, EyeOff, Pencil } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CopyButton } from '@/components/ui/copy-button'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/admin'
import { cn } from '@/lib/cn'
import type {
  PaymentGatewayField,
  PaymentGatewayItem,
  PaymentGatewayMode,
  SaveCredentialsPayload,
} from './types'

const props = withDefaults(
  defineProps<{
    gateway: PaymentGatewayItem
    saving?: boolean
    errors?: Record<string, string>
  }>(),
  {
    saving: false,
    errors: () => ({}),
  },
)

const emit = defineEmits<{
  'open-design': []
  save: [payload: SaveCredentialsPayload]
}>()

const activeTab = ref<PaymentGatewayMode>(props.gateway.mode)
const formValues = ref<Record<string, string>>({})
const planPriceValues = ref<Record<string, string>>({})
const revealedSecrets = ref<Record<string, boolean>>({})

const modeConfig = computed(() => props.gateway.credentials[activeTab.value])

watch(
  () => props.gateway.id,
  () => {
    activeTab.value = props.gateway.mode
  },
)

// Snapshot only public values so in-place refreshes and removed fields reconcile safely.
const baseline = computed(() => {
  const config = modeConfig.value
  return {
    id: props.gateway.id,
    mode: activeTab.value,
    fields: config.fields.map((field) => ({
      key: field.key,
      secret: field.type === 'secret',
      value: field.type === 'secret' ? '' : (config.values[field.key] ?? ''),
    })),
    prices:
      config.planPrices?.map(({ key }) => ({ key, value: config.planPriceValues?.[key] ?? '' })) ??
      [],
  }
})

watch(
  baseline,
  (next, previous) => {
    const same = previous?.id === next.id && previous.mode === next.mode
    const fields = new Map(previous?.fields.map((field) => [field.key, field]))
    const prices = new Map(previous?.prices.map((price) => [price.key, price.value]))
    const values: Record<string, string> = Object.create(null)
    const plans: Record<string, string> = Object.create(null)
    const visible: Record<string, boolean> = Object.create(null)
    for (const field of next.fields) {
      const last = fields.get(field.key)
      const current = formValues.value[field.key]
      const retain = same && last?.secret === field.secret
      values[field.key] =
        retain && current !== undefined && current !== last.value ? current : field.value
      if (retain && field.secret && revealedSecrets.value[field.key]) visible[field.key] = true
    }
    for (const { key, value } of next.prices) {
      const current = planPriceValues.value[key]
      plans[key] =
        same && prices.has(key) && current !== undefined && current !== prices.get(key)
          ? current
          : value
    }
    formValues.value = values
    planPriceValues.value = plans
    revealedSecrets.value = visible
  },
  { immediate: true },
)

function switchTab(mode: PaymentGatewayMode) {
  if (!props.saving) activeTab.value = mode
}

function toggleSecret(key: string) {
  revealedSecrets.value = {
    ...revealedSecrets.value,
    [key]: !revealedSecrets.value[key],
  }
}

function fieldPlaceholder(field: PaymentGatewayField): string | undefined {
  if (field.type === 'secret' && field.saved) {
    return '••••••••••••••••••••••••'
  }
  return field.placeholder
}

function fieldHelp(field: PaymentGatewayField): string | undefined {
  if (field.type === 'secret' && field.saved) {
    return field.help ?? 'Stored encrypted. Leave blank to keep existing key.'
  }
  return field.help
}

function submitGateway() {
  const gatewayId = props.gateway.id
  const mode = activeTab.value
  const values = { ...formValues.value }
  emit('save', {
    mode,
    values,
    planPriceValues: modeConfig.value.planPrices?.length ? { ...planPriceValues.value } : undefined,
  })
  return () => {
    if (props.gateway.id !== gatewayId || activeTab.value !== mode) return
    for (const field of modeConfig.value.fields) {
      if (field.type === 'secret' && formValues.value[field.key] === values[field.key]) {
        formValues.value[field.key] = ''
        revealedSecrets.value[field.key] = false
      }
    }
  }
}

const { form, save, handleSubmit } = useSettingsForm(props, submitGateway)
defineExpose({ submit: save })
</script>

<template>
  <form ref="form" @submit.prevent="handleSubmit">
    <Card class="border-border/60">
      <CardHeader class="flex flex-row items-center justify-between border-b border-border/60 p-5">
        <CardTitle class="text-base font-semibold">{{ gateway.name }}</CardTitle>
        <Button type="button" variant="outline" size="sm" @click="emit('open-design')">
          <Pencil class="size-3.5" aria-hidden="true" />
          Edit
        </Button>
      </CardHeader>

      <CardContent class="space-y-6 p-5">
        <p
          class="text-xs font-medium"
          :class="activeTab === 'live' ? 'text-emerald-600' : 'text-amber-600'"
        >
          {{
            activeTab === 'live'
              ? 'Your Store is in Live mode'
              : gateway.sandboxLabel
                ? 'Your Store is in Sandbox (Test) mode'
                : 'Your Store is in Test mode'
          }}
        </p>

        <div class="flex items-center gap-6 border-b border-border/60" role="tablist">
          <button
            type="button"
            role="tab"
            :disabled="saving"
            :aria-selected="activeTab === 'live'"
            :class="
              cn(
                '-mb-px cursor-pointer border-b-2 pb-2.5 text-sm font-medium transition-colors',
                activeTab === 'live'
                  ? 'border-foreground text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )
            "
            @click="switchTab('live')"
          >
            Live credentials
          </button>
          <button
            type="button"
            role="tab"
            :disabled="saving"
            :aria-selected="activeTab === 'test'"
            :class="
              cn(
                '-mb-px cursor-pointer border-b-2 pb-2.5 text-sm font-medium transition-colors',
                activeTab === 'test'
                  ? 'border-foreground text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )
            "
            @click="switchTab('test')"
          >
            Test credentials
          </button>
        </div>

        <div class="space-y-4">
          <FormField
            v-for="field in modeConfig.fields"
            :key="`${activeTab}-${field.key}`"
            :label="field.label"
            :required="field.required && !(field.type === 'secret' && field.saved)"
            :help="fieldHelp(field)"
            :error="errors[`${gateway.id}.${field.key}`] ?? errors[field.key]"
          >
            <template #default="{ id, invalid, describedBy, required }">
              <div v-if="field.type === 'secret'" class="relative">
                <Input
                  :id="id"
                  v-model="formValues[field.key]"
                  :type="revealedSecrets[field.key] ? 'text' : 'password'"
                  autocomplete="new-password"
                  :placeholder="fieldPlaceholder(field)"
                  :invalid="invalid"
                  :required="required"
                  :aria-describedby="describedBy"
                  class="pr-10"
                />
                <button
                  type="button"
                  :aria-label="
                    revealedSecrets[field.key] ? `Hide ${field.label}` : `Show ${field.label}`
                  "
                  class="absolute inset-y-0 right-2.5 flex cursor-pointer items-center text-muted-foreground hover:text-foreground"
                  @click="toggleSecret(field.key)"
                >
                  <EyeOff v-if="revealedSecrets[field.key]" class="size-4" aria-hidden="true" />
                  <Eye v-else class="size-4" aria-hidden="true" />
                </button>
              </div>
              <Input
                v-else
                :id="id"
                v-model="formValues[field.key]"
                type="text"
                autocomplete="off"
                :placeholder="fieldPlaceholder(field)"
                :invalid="invalid"
                :required="required"
                :aria-describedby="describedBy"
              />
            </template>
          </FormField>
        </div>

        <div
          v-if="modeConfig.planPrices?.length"
          class="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-4"
        >
          <p class="text-sm font-medium text-foreground">Plan Price IDs</p>
          <div class="grid gap-3 sm:grid-cols-2">
            <FormField
              v-for="price in modeConfig.planPrices"
              :key="price.key"
              :label="price.label"
              :error="errors[`${gateway.id}.${price.key}`] ?? errors[price.key]"
            >
              <template #default="{ id, invalid, describedBy }">
                <Input
                  :id="id"
                  v-model="planPriceValues[price.key]"
                  :invalid="invalid"
                  :aria-describedby="describedBy"
                  autocomplete="off"
                  :placeholder="price.placeholder"
                />
              </template>
            </FormField>
          </div>
        </div>

        <div
          v-if="modeConfig.note"
          class="space-y-1 rounded-lg border border-border/60 bg-muted/20 p-4 text-xs"
        >
          <p class="font-medium text-foreground">{{ modeConfig.note.title }}</p>
          <p class="leading-relaxed text-muted-foreground">{{ modeConfig.note.body }}</p>
        </div>

        <div v-if="gateway.webhookUrl" class="space-y-2.5 pt-2">
          <p class="text-sm font-medium text-foreground">Webhook URL</p>
          <div
            class="flex items-center gap-2 rounded-md border border-border/60 bg-muted/50 px-3 py-2 text-xs"
          >
            <code class="min-w-0 flex-1 truncate text-foreground">{{ gateway.webhookUrl }}</code>
            <CopyButton :value="gateway.webhookUrl" />
          </div>
          <p v-if="gateway.webhookInstructions" class="text-xs text-muted-foreground">
            {{ gateway.webhookInstructions }}
          </p>
        </div>
      </CardContent>
    </Card>

    <div class="mt-4 flex items-center justify-end">
      <Button type="submit" size="sm" :loading="saving">Save Settings</Button>
    </div>
  </form>
</template>
