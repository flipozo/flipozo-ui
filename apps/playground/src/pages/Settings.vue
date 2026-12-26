<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CreditCard, Lock, Settings2 } from '@lucide/vue'
import {
  Button,
  SiteSettingsView,
  PaymentGatewaysView,
  SettingsLayout,
  SocialLoginSettingsView,
  Tabs,
  TabsContent,
  useToast,
  type BrandingAssetVariant,
  type SiteSettingsData,
  type PaymentGatewayItem,
  type PaymentGatewaySubView,
  type SaveCredentialsPayload,
  type SaveCustomizationPayload,
  type SaveSiteSettingsPayload,
  type SaveSocialLoginPayload,
  type SettingsNavItem,
  type SocialProviderConfig,
} from '@flipozo/admin-ui'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const sectionRoutes: Record<string, string> = {
  'site-setup': 'site-settings',
  'social-login': 'login/social-login',
  payments: 'payments',
}

function getRouteSectionPath(param: unknown): string {
  if (Array.isArray(param)) return param.join('/')
  return String(param ?? 'site-settings')
}

function sectionFromRoute(param: unknown): string {
  const key = getRouteSectionPath(param)
  if (key === 'site-settings' || key === 'site-settings/site-setup' || key === 'site-setup') {
    return 'site-setup'
  }
  if (
    key === 'login/social-login' ||
    key === 'login-settings/social-login' ||
    key === 'social-login'
  ) {
    return 'social-login'
  }
  if (key === 'payments') return 'payments'
  return 'site-setup'
}

const activeSection = ref(sectionFromRoute(route.params.section))

watch(
  () => route.params.section,
  (next) => {
    const resolved = sectionFromRoute(next)
    if (activeSection.value !== resolved) {
      activeSection.value = resolved
    }
  },
)

watch(activeSection, (next) => {
  const slug = sectionRoutes[next] ?? 'site-settings'
  if (getRouteSectionPath(route.params.section) !== slug) {
    void router.replace(`/settings/${slug}`)
  }
})

const sections: SettingsNavItem[] = [
  {
    id: 'site-settings',
    label: 'Site Settings',
    icon: Settings2,
    children: [{ id: 'site-setup', label: 'Site Setup' }],
  },
  {
    id: 'login',
    label: 'Login Settings',
    icon: Lock,
    children: [{ id: 'social-login', label: 'Social Login' }],
  },
  {
    id: 'payments',
    label: 'Payment Settings',
    description: 'Gateways, credentials & checkout',
    icon: CreditCard,
  },
]

// --- General Settings ---
const generalSettings = ref<SiteSettingsData>({
  brandName: 'Flipozo',
  supportEmail: 'support@example.com',
  checkoutCurrency: 'USD',
  numberFormat: 'comma_dot',
  currencyFormat: 'symbol_before',
  containerWidth: '1366px',
})
const savingGeneral = ref(false)
const siteSettingsRef = ref<InstanceType<typeof SiteSettingsView> | null>(null)
const socialLoginRef = ref<InstanceType<typeof SocialLoginSettingsView> | null>(null)

function handleSaveGeneral(payload: SaveSiteSettingsPayload) {
  savingGeneral.value = true
  setTimeout(() => {
    generalSettings.value = {
      ...generalSettings.value,
      ...payload,
    }
    savingGeneral.value = false
    toast.success('General settings saved', `Updated ${payload.brandName}.`)
  }, 350)
}

function handleUploadAsset(variant: BrandingAssetVariant, file: File) {
  const url = URL.createObjectURL(file)
  if (variant === 'light') generalSettings.value.logoUrl = url
  else if (variant === 'dark') generalSettings.value.logoDarkUrl = url
  else generalSettings.value.faviconUrl = url
  toast.success('Asset uploaded', `Updated ${variant} branding image.`)
}

function handleRemoveAsset(variant: BrandingAssetVariant) {
  if (variant === 'light') generalSettings.value.logoUrl = undefined
  else if (variant === 'dark') generalSettings.value.logoDarkUrl = undefined
  else generalSettings.value.faviconUrl = undefined
  toast.success('Asset removed', `Removed ${variant} branding image.`)
}

// --- Login Settings ---
const origin = typeof window !== 'undefined' ? window.location.origin : 'https://example.com'
const socialLoginEnabled = ref(true)
const savingSocial = ref(false)
const socialProviders = ref<SocialProviderConfig[]>([
  {
    id: 'google',
    name: 'Google',
    subtitle: 'Needs an app you create in Google Cloud Console.',
    idLabel: 'Google Client ID',
    secretLabel: 'Google Client Secret',
    idPlaceholder: '1234567890-abc.apps.googleusercontent.com',
    enabled: true,
    clientId: '1234567890-demo.apps.googleusercontent.com',
    hasClientSecret: true,
    redirectUrl: `${origin}/auth/google/callback`,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    subtitle: 'Needs an Instagram app from the Meta developer dashboard.',
    idLabel: 'Instagram App ID',
    secretLabel: 'Instagram App Secret',
    idPlaceholder: 'Instagram App ID',
    enabled: true,
    clientId: '',
    hasClientSecret: false,
    redirectUrl: `${origin}/auth/instagram/callback`,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    subtitle: 'Needs an app from the Meta developer dashboard.',
    idLabel: 'Facebook App ID',
    secretLabel: 'Facebook App Secret',
    idPlaceholder: 'Facebook App ID',
    enabled: false,
    clientId: '',
    hasClientSecret: false,
    redirectUrl: `${origin}/auth/facebook/callback`,
  },
  {
    id: 'github',
    name: 'GitHub',
    subtitle: 'Needs an OAuth app from your GitHub Developer Settings.',
    idLabel: 'GitHub Client ID',
    secretLabel: 'GitHub Client Secret',
    idPlaceholder: 'GitHub Client ID',
    enabled: false,
    clientId: '',
    hasClientSecret: false,
    redirectUrl: `${origin}/auth/github/callback`,
  },
])

function handleSaveSocialLogin(payload: SaveSocialLoginPayload) {
  savingSocial.value = true
  setTimeout(() => {
    socialLoginEnabled.value = payload.enabled
    socialProviders.value = socialProviders.value.map((provider) => {
      const next = payload.providers[provider.id]
      if (!next) return provider
      return {
        ...provider,
        enabled: next.enabled,
        clientId: next.clientId,
        hasClientSecret: provider.hasClientSecret || next.clientSecret.trim() !== '',
      }
    })
    savingSocial.value = false
    toast.success('Social login saved', 'OAuth provider settings updated.')
  }, 350)
}

// --- Payment Settings ---
const gateways = ref<PaymentGatewayItem[]>([
  {
    id: 'razorpay',
    name: 'Razorpay',
    description: 'Accept UPI, cards, netbanking, and wallets across India and internationally.',
    enabled: true,
    mode: 'test',
    webhookUrl: 'https://demo.example.com/webhooks/razorpay',
    webhookInstructions:
      'Add this URL in Razorpay Dashboard → Settings → Webhooks and enable payment.captured.',
    credentials: {
      live: {
        fields: [
          { key: 'api_key', label: 'API Key', placeholder: 'rzp_live_...' },
          { key: 'key_secret', label: 'Key Secret', type: 'secret', saved: false },
          { key: 'webhook_secret', label: 'Webhook Secret', type: 'secret', saved: false },
        ],
        values: { api_key: '' },
        note: {
          title: 'International Payments',
          body: 'Enable international cards in your Razorpay dashboard to accept non-INR currencies.',
        },
      },
      test: {
        fields: [
          { key: 'api_key', label: 'API Key', placeholder: 'rzp_test_...' },
          { key: 'key_secret', label: 'Key Secret', type: 'secret', saved: true },
          { key: 'webhook_secret', label: 'Webhook Secret', type: 'secret', saved: true },
        ],
        values: { api_key: 'rzp_test_demo12345' },
        note: {
          title: 'International Payments',
          body: 'Test mode simulates INR and international card flows without charging real funds.',
        },
      },
    },
    customization: {
      label: 'Razorpay (UPI / Cards)',
      checkoutInstructions: '<p>Complete payment securely via Razorpay.</p>',
      thankYouInstructions: '<p>Thank you! Your Razorpay payment has been confirmed.</p>',
    },
  },
  {
    id: 'paypal',
    name: 'PayPal',
    description: 'Accept PayPal balance, Pay Later, and major debit/credit cards worldwide.',
    enabled: false,
    mode: 'test',
    sandboxLabel: true,
    webhookUrl: 'https://demo.example.com/webhooks/paypal',
    webhookInstructions:
      'Paste this URL in PayPal Developer Dashboard → Apps & Credentials → Webhooks.',
    credentials: {
      live: {
        fields: [
          { key: 'client_id', label: 'Client ID', placeholder: 'Live PayPal Client ID' },
          { key: 'client_secret', label: 'Client Secret', type: 'secret', saved: false },
          { key: 'webhook_id', label: 'Webhook ID', placeholder: 'Optional Webhook ID' },
        ],
        values: { client_id: '', webhook_id: '' },
      },
      test: {
        fields: [
          { key: 'client_id', label: 'Client ID', placeholder: 'Sandbox PayPal Client ID' },
          { key: 'client_secret', label: 'Client Secret', type: 'secret', saved: true },
          { key: 'webhook_id', label: 'Webhook ID', placeholder: 'Optional Webhook ID' },
        ],
        values: { client_id: 'sb-client-demo-001', webhook_id: '' },
      },
    },
    customization: {
      label: 'PayPal',
      checkoutInstructions: '<p>You will be redirected to PayPal to authorize payment.</p>',
      thankYouInstructions: '<p>Thank you for paying with PayPal.</p>',
    },
  },
  {
    id: 'stripe',
    name: 'Stripe',
    description: 'Accept global credit cards, Apple Pay, Google Pay, and recurring subscriptions.',
    enabled: true,
    mode: 'live',
    webhookUrl: 'https://demo.example.com/webhooks/stripe',
    webhookInstructions:
      'Add this endpoint in Stripe Dashboard → Developers → Webhooks for checkout.session.completed.',
    credentials: {
      live: {
        fields: [
          { key: 'publishable_key', label: 'Publishable Key', placeholder: 'pk_live_...' },
          { key: 'secret_key', label: 'Secret Key', type: 'secret', saved: true },
          { key: 'webhook_secret', label: 'Webhook Secret', type: 'secret', saved: true },
        ],
        values: { publishable_key: 'pk_live_demo98765' },
        planPrices: [
          { key: 'starter_monthly', label: 'Starter Monthly', placeholder: 'price_...' },
          { key: 'pro_monthly', label: 'Pro Monthly', placeholder: 'price_...' },
        ],
        planPriceValues: {
          starter_monthly: 'price_starter_live',
          pro_monthly: 'price_pro_live',
        },
      },
      test: {
        fields: [
          { key: 'publishable_key', label: 'Publishable Key', placeholder: 'pk_test_...' },
          { key: 'secret_key', label: 'Secret Key', type: 'secret', saved: true },
          { key: 'webhook_secret', label: 'Webhook Secret', type: 'secret', saved: false },
        ],
        values: { publishable_key: 'pk_test_demo98765' },
        planPrices: [
          { key: 'starter_monthly', label: 'Starter Monthly', placeholder: 'price_...' },
          { key: 'pro_monthly', label: 'Pro Monthly', placeholder: 'price_...' },
        ],
        planPriceValues: {
          starter_monthly: 'price_starter_test',
          pro_monthly: 'price_pro_test',
        },
      },
    },
    customization: {
      label: 'Credit / Debit Card (Stripe)',
      checkoutInstructions: '<p>Encrypted checkout powered by Stripe.</p>',
      thankYouInstructions: '<p>Receipt sent to your email address.</p>',
    },
  },
])

const selectedGatewayId = ref<string | null>(null)
const subView = ref<PaymentGatewaySubView>('credentials')
const savingGateway = ref(false)
const uploadError = ref<string | null>(null)

function handleReorder(ids: string[]) {
  const map = new Map(gateways.value.map((gw) => [gw.id, gw]))
  gateways.value = ids.map((id) => map.get(id)!).filter(Boolean)
  toast.success('Order updated', `Saved gateway order: ${ids.join(', ')}`)
}

function handleToggleActivation(id: string, enabled: boolean) {
  const gw = gateways.value.find((item) => item.id === id)
  if (!gw) return
  gw.enabled = enabled
  toast.success(enabled ? 'Gateway enabled' : 'Gateway disabled', `${gw.name} updated.`)
}

function handleSaveCredentials(id: string, payload: SaveCredentialsPayload) {
  const gw = gateways.value.find((item) => item.id === id)
  if (!gw) return
  savingGateway.value = true
  setTimeout(() => {
    const modeCfg = gw.credentials[payload.mode]
    for (const field of modeCfg.fields) {
      if (field.type === 'secret') {
        if (payload.values[field.key]?.trim()) field.saved = true
      } else {
        modeCfg.values[field.key] = payload.values[field.key] ?? ''
      }
    }
    if (payload.planPriceValues) {
      modeCfg.planPriceValues = { ...payload.planPriceValues }
    }
    savingGateway.value = false
    toast.success('Credentials saved', `${gw.name} (${payload.mode}) settings updated.`)
  }, 400)
}

function handleSaveCustomization(id: string, payload: SaveCustomizationPayload) {
  const gw = gateways.value.find((item) => item.id === id)
  if (!gw) return
  savingGateway.value = true
  setTimeout(() => {
    gw.customization = {
      label: payload.label,
      logoUrl: payload.removeLogo ? undefined : payload.logoUrl,
      checkoutInstructions: payload.checkoutInstructions,
      thankYouInstructions: payload.thankYouInstructions,
    }
    savingGateway.value = false
    toast.success('Customization saved', `${gw.name} checkout display updated.`)
  }, 400)
}

function handleUploadLogo(id: string, file: File) {
  uploadError.value = null
  const gw = gateways.value.find((item) => item.id === id)
  if (!gw) return
  gw.customization.logoUrl = URL.createObjectURL(file)
  toast.success('Logo uploaded', `Preview updated for ${gw.name}.`)
}
</script>

<template>
  <SettingsLayout v-model="activeSection" title="Settings" :items="sections">
    <template #actions>
      <Button
        v-if="activeSection === 'site-setup'"
        type="button"
        size="sm"
        shortcut="⌘S"
        :loading="savingGeneral"
        @click="siteSettingsRef?.save()"
      >
        Save
      </Button>
      <Button
        v-else-if="activeSection === 'social-login'"
        type="button"
        size="sm"
        shortcut="⌘S"
        :loading="savingSocial"
        @click="socialLoginRef?.save()"
      >
        Save
      </Button>
    </template>

    <Tabs v-model="activeSection">
      <TabsContent value="site-setup" class="mt-0">
        <SiteSettingsView
          ref="siteSettingsRef"
          :model-value="generalSettings"
          :show-top-actions="false"
          :saving="savingGeneral"
          @save="handleSaveGeneral"
          @upload-asset="handleUploadAsset"
          @remove-asset="handleRemoveAsset"
        />
      </TabsContent>

      <TabsContent value="social-login" class="mt-0">
        <SocialLoginSettingsView
          ref="socialLoginRef"
          :enabled="socialLoginEnabled"
          :providers="socialProviders"
          :show-top-actions="false"
          :saving="savingSocial"
          @save="handleSaveSocialLogin"
        />
      </TabsContent>

      <TabsContent value="payments" class="mt-0">
        <PaymentGatewaysView
          :gateways="gateways"
          :selected-id="selectedGatewayId"
          :sub-view="subView"
          :saving="savingGateway"
          :upload-error="uploadError"
          @select="
            (id) => {
              selectedGatewayId = id
              subView = 'credentials'
            }
          "
          @back="selectedGatewayId = null"
          @open-design="subView = 'customization'"
          @back-to-gateway="subView = 'credentials'"
          @reorder="handleReorder"
          @toggle-activation="handleToggleActivation"
          @save-credentials="handleSaveCredentials"
          @save-customization="handleSaveCustomization"
          @upload-logo="handleUploadLogo"
        />
      </TabsContent>
    </Tabs>
  </SettingsLayout>
</template>
