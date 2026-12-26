<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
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

const masterEnabled = ref(props.enabled)
const draft = reactive<
  Record<string, { enabled: boolean; clientId: string; clientSecret: string }>
>({})

function syncDraft(providers: SocialProviderConfig[]) {
  for (const key of Object.keys(draft)) {
    if (!providers.some((p) => p.id === key)) {
      delete draft[key]
    }
  }
  for (const provider of providers) {
    draft[provider.id] = {
      enabled: provider.enabled,
      clientId: provider.clientId ?? '',
      // Always clear secret inputs on mount/sync so raw secrets never enter the DOM
      clientSecret: '',
    }
  }
}

watch(
  () => props.enabled,
  (next) => {
    masterEnabled.value = next
  },
  { immediate: true },
)

watch(
  () => props.providers,
  (next) => {
    syncDraft(next)
  },
  { immediate: true, deep: true },
)

function ensureDraft(provider: SocialProviderConfig) {
  if (!draft[provider.id]) {
    draft[provider.id] = {
      enabled: provider.enabled,
      clientId: provider.clientId ?? '',
      clientSecret: '',
    }
  }
  return draft[provider.id]!
}

function isProviderReady(provider: SocialProviderConfig): boolean {
  const state = ensureDraft(provider)
  return (
    state.clientId.trim() !== '' && (state.clientSecret.trim() !== '' || provider.hasClientSecret)
  )
}

function handleSave() {
  const providersPayload: SaveSocialLoginPayload['providers'] = {}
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
  // Clear secret inputs after save
  for (const provider of props.providers) {
    if (draft[provider.id]) {
      draft[provider.id]!.clientSecret = ''
    }
  }
}

defineExpose({ save: handleSave })
</script>

<template>
  <form class="space-y-4" @submit.prevent="handleSave">
    <div v-if="showTopActions || $slots.actions" class="flex justify-end">
      <slot name="actions" :saving="saving" :save="handleSave">
        <Button type="button" size="sm" shortcut="⌘S" :loading="saving" @click="handleSave">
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
      <Card v-for="provider in providers" :key="provider.id" class="border-border/60">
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
                <p class="text-sm font-medium text-foreground">{{ provider.idLabel }}</p>
              </div>
              <FormField class="md:col-span-2" :error="errors[`${provider.id}.clientId`]">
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
                <p class="text-sm font-medium text-foreground">{{ provider.secretLabel }}</p>
                <p v-if="provider.hasClientSecret" class="mt-0.5 text-xs text-muted-foreground">
                  Saved securely (leave blank to keep current).
                </p>
              </div>
              <FormField class="md:col-span-2" :error="errors[`${provider.id}.clientSecret`]">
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
                <CopyButton :value="provider.redirectUrl" size="sm" variant="ghost" />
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
