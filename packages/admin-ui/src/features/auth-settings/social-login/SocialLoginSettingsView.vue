<script setup lang="ts">
import { reactive, useId, watch } from 'vue'
import { useDraftField, useSettingsForm } from '../../settings/useSettingsForm'
import { KeyRound } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CopyButton } from '@/components/ui/copy-button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { FormField } from '@/components/admin'
import { resolveSocialProviderLogo } from './defaultLogos'
import type { SaveSocialLoginPayload, SocialProviderConfig } from './types'

const props = withDefaults(
  defineProps<{
    enabled: boolean
    providers: SocialProviderConfig[]
    showTopActions?: boolean
    saving?: boolean
    errors?: Record<string, string>
  }>(),
  {
    showTopActions: true,
    saving: false,
    errors: () => ({}),
  },
)

const emit = defineEmits<{
  save: [payload: SaveSocialLoginPayload]
}>()

defineSlots<{
  actions?: (props: { saving: boolean; save: () => void }) => unknown
  'provider-icon'?: (props: { provider: SocialProviderConfig }) => unknown
  'provider-extra'?: (props: { provider: SocialProviderConfig }) => unknown
}>()

const fieldPrefix = useId()
const masterEnabled = useDraftField(() => props.enabled)
type ProviderDraft = SaveSocialLoginPayload['providers'][string]
const draft = reactive(new Map<string, ProviderDraft>())

watch(
  () => props.providers.map(({ id, enabled, clientId }) => ({ id, enabled, clientId })),
  (providers, previous) => {
    const old = new Map(previous?.map((p) => [p.id, p]))
    const ids = new Set(providers.map((p) => p.id))
    for (const id of draft.keys()) {
      if (!ids.has(id)) draft.delete(id)
    }
    for (const { id, enabled, clientId } of providers) {
      const state = draft.get(id)
      const last = old.get(id)
      if (!state || !last) {
        draft.set(id, { enabled, clientId, clientSecret: '' })
        continue
      }
      if (state.enabled === last.enabled) state.enabled = enabled
      if (state.clientId === last.clientId) state.clientId = clientId
    }
  },
  { immediate: true },
)

function providerLabel(provider: SocialProviderConfig, label: string) {
  return label.toLowerCase().includes(provider.name.toLowerCase())
    ? label
    : provider.name + ' ' + label
}

function ensureDraft(provider: SocialProviderConfig) {
  return draft.get(provider.id)!
}

function isProviderReady(provider: SocialProviderConfig): boolean {
  const state = ensureDraft(provider)
  return (
    state.clientId.trim() !== '' && (state.clientSecret.trim() !== '' || provider.hasClientSecret)
  )
}

function handleSave() {
  const providersPayload: SaveSocialLoginPayload['providers'] = Object.create(null)
  for (const provider of props.providers) {
    const state = ensureDraft(provider)
    providersPayload[provider.id] = {
      enabled: state.enabled,
      clientId: state.clientId.trim(),
      clientSecret: state.clientSecret.trim(),
    }
  }
  emit('save', {
    enabled: masterEnabled.value,
    providers: providersPayload,
  })
  // Never hydrate from stored secrets. Preserve edits made during the request.
  return () => {
    for (const [id, state] of draft) {
      const sent = providersPayload[id]
      if (!sent) continue
      if (state.clientId.trim() === sent.clientId) state.clientId = sent.clientId
      if (state.clientSecret.trim() === sent.clientSecret) state.clientSecret = ''
    }
  }
}

const { form, save, handleSubmit } = useSettingsForm(props, handleSave)
defineExpose({ save })
</script>

<template>
  <form ref="form" class="space-y-4" @submit.prevent="handleSubmit">
    <div v-if="showTopActions || $slots.actions" class="flex justify-end">
      <slot name="actions" :saving="saving" :save="save">
        <Button type="button" size="sm" shortcut="⌘S" :loading="saving" @click="save">
          Save
        </Button>
      </slot>
    </div>

    <!-- Master Toggle -->
    <Card class="border-border/60">
      <CardContent class="p-0">
        <div class="flex items-center justify-between gap-4 px-6 py-5">
          <div>
            <p class="text-sm font-semibold text-foreground">Social login</p>
            <p class="mt-0.5 text-xs text-muted-foreground">
              With this off, none of the sign-in buttons below appear on the login page, whatever
              their own switches say.
            </p>
          </div>
          <Switch v-model="masterEnabled" aria-label="Social login" />
        </div>
      </CardContent>
    </Card>

    <!-- Provider Cards -->
    <template v-if="masterEnabled">
      <Card v-for="(provider, index) in providers" :key="provider.id" class="border-border/60">
        <div class="flex items-center justify-between gap-4 px-6 py-4">
          <div class="flex items-center gap-3.5">
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-muted/20"
            >
              <slot name="provider-icon" :provider="provider">
                <img
                  v-if="resolveSocialProviderLogo(provider.id, provider.logoUrl)"
                  :src="resolveSocialProviderLogo(provider.id, provider.logoUrl)"
                  :alt="provider.name"
                  class="size-5 object-contain"
                />
                <KeyRound v-else class="size-4 text-muted-foreground" aria-hidden="true" />
              </slot>
            </span>
            <div>
              <div class="flex items-center gap-2">
                <p class="text-sm font-semibold text-foreground">{{ provider.name }}</p>
                <Badge
                  v-if="ensureDraft(provider).enabled"
                  :variant="isProviderReady(provider) ? 'success' : 'warning'"
                  radius="full"
                >
                  {{ isProviderReady(provider) ? 'Ready' : 'Not set up yet' }}
                </Badge>
              </div>
              <p class="mt-0.5 text-xs text-muted-foreground">{{ provider.subtitle }}</p>
            </div>
          </div>
          <Switch v-model="ensureDraft(provider).enabled" :aria-label="provider.name" />
        </div>

        <template v-if="ensureDraft(provider).enabled">
          <Separator />
          <CardContent class="flex flex-col gap-4 p-5">
            <!-- Client / App ID -->
            <div class="grid gap-3 md:grid-cols-3 md:items-center md:gap-4">
              <div>
                <label
                  :for="fieldPrefix + '-clientId-' + index"
                  class="text-sm font-medium text-foreground"
                  >{{ providerLabel(provider, provider.idLabel) }}</label
                >
              </div>
              <FormField
                :for-id="fieldPrefix + '-clientId-' + index"
                class="md:col-span-2"
                :error="errors[`${provider.id}.clientId`]"
              >
                <template #default="{ id, invalid, describedBy }">
                  <Input
                    :id="id"
                    v-model="ensureDraft(provider).clientId"
                    autocomplete="off"
                    :placeholder="provider.idPlaceholder"
                    :invalid="invalid"
                    :aria-describedby="describedBy"
                  />
                </template>
              </FormField>
            </div>

            <Separator />

            <!-- Client / App Secret -->
            <div class="grid gap-3 md:grid-cols-3 md:items-center md:gap-4">
              <div>
                <label
                  :for="fieldPrefix + '-clientSecret-' + index"
                  class="text-sm font-medium text-foreground"
                  >{{ providerLabel(provider, provider.secretLabel) }}</label
                >
                <p v-if="provider.hasClientSecret" class="mt-0.5 text-xs text-muted-foreground">
                  Saved securely (leave blank to keep current).
                </p>
              </div>
              <FormField
                :for-id="fieldPrefix + '-clientSecret-' + index"
                class="md:col-span-2"
                :error="errors[`${provider.id}.clientSecret`]"
              >
                <template #default="{ id, invalid, describedBy }">
                  <Input
                    :id="id"
                    v-model="ensureDraft(provider).clientSecret"
                    type="password"
                    autocomplete="new-password"
                    :placeholder="provider.hasClientSecret ? '••••••••••••' : provider.secretLabel"
                    :invalid="invalid"
                    :aria-describedby="describedBy"
                  />
                </template>
              </FormField>
            </div>

            <Separator />

            <!-- Redirect URL -->
            <div class="grid gap-3 md:grid-cols-3 md:items-center md:gap-4">
              <div>
                <p class="text-sm font-medium text-foreground">Redirect URL</p>
                <p class="mt-0.5 text-xs text-muted-foreground">
                  Paste this into the app you created, where it asks for a redirect URL. It has to
                  match exactly or sign-in fails.
                </p>
              </div>
              <div
                class="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-xs text-foreground md:col-span-2"
              >
                <span class="min-w-0 select-all truncate">{{ provider.redirectUrl }}</span>
                <CopyButton
                  :aria-label="'Copy redirect URL for ' + provider.name"
                  :value="provider.redirectUrl"
                  size="sm"
                  variant="ghost"
                />
              </div>
            </div>

            <slot name="provider-extra" :provider="provider" />
          </CardContent>
        </template>
      </Card>
    </template>

    <div class="flex justify-end">
      <Button type="submit" shortcut="⌘S" :loading="saving">Save</Button>
    </div>
  </form>
</template>
