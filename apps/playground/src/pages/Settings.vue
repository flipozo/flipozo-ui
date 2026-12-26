<script setup lang="ts">
import { ref } from 'vue'
import { CreditCard, ShieldCheck, User } from '@lucide/vue'
import {
  Button,
  FormField,
  FormSection,
  Input,
  PaymentGatewaysView,
  SettingsLayout,
  Switch,
  Tabs,
  TabsContent,
  useToast,
  type PaymentGatewayItem,
  type PaymentGatewaySubView,
  type SaveCredentialsPayload,
  type SaveCustomizationPayload,
  type SettingsNavItem,
} from '@flipozo/admin-ui'

const toast = useToast()
const activeSection = ref('payments')
const sections: SettingsNavItem[] = [
  { id: 'profile', label: 'Profile', description: 'Display name and email', icon: User },
  {
    id: 'payments',
    label: 'Payment Settings',
    description: 'Gateways, credentials & checkout',
    icon: CreditCard,
  },
  {
    id: 'security',
    label: 'Security & Access',
    icon: ShieldCheck,
    children: [
      { id: 'sessions', label: 'Active Sessions', description: 'Signed-in devices' },
      { id: 'api-keys', label: 'API Keys', description: 'Manage integration tokens' },
    ],
  },
]

const profile = ref({
  name: 'Elena Vance',
  email: 'elena.vance@example.com',
  title: 'Principal Operations Lead',
})

const autoRevokeIdle = ref(true)
const apiKeyPrefix = ref('flz_live_••••••••••••9a2f')
const saving = ref(false)

function saveProfile() {
  if (saving.value) return
  saving.value = true
  setTimeout(() => {
    saving.value = false
  }, 1200)
}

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
    modeCfg.values = { ...modeCfg.values, ...payload.values }
    for (const field of modeCfg.fields) {
      if (field.type === 'secret' && payload.values[field.key]?.trim()) {
        field.saved = true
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
        v-if="activeSection !== 'payments'"
        shortcut="⌘S"
        :loading="saving"
        @click="saveProfile"
      >
        Save
      </Button>
    </template>

    <Tabs v-model="activeSection">
      <TabsContent value="profile" class="mt-0">
        <FormSection title="Profile Information" description="Update your display name and email.">
          <FormField label="Display Name" required>
            <template #default="{ id }">
              <Input :id="id" v-model="profile.name" />
            </template>
          </FormField>
          <FormField label="Email Address" required>
            <template #default="{ id }">
              <Input :id="id" v-model="profile.email" type="email" />
            </template>
          </FormField>
          <FormField label="Job Title">
            <template #default="{ id }">
              <Input :id="id" v-model="profile.title" />
            </template>
          </FormField>
        </FormSection>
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

      <TabsContent value="sessions" class="mt-0">
        <FormSection
          title="Active Sessions"
          description="Control how signed-in devices stay authenticated."
        >
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-medium">Auto-revoke idle sessions</p>
              <p class="text-xs text-muted-foreground">Sign out inactive devices after 14 days.</p>
            </div>
            <Switch v-model="autoRevokeIdle" aria-label="Auto-revoke idle sessions" />
          </div>
        </FormSection>
      </TabsContent>

      <TabsContent value="api-keys" class="mt-0">
        <FormSection title="API Keys" description="Tokens used for server-to-server integrations.">
          <FormField label="Active Token">
            <template #default="{ id }">
              <Input :id="id" v-model="apiKeyPrefix" readonly />
            </template>
          </FormField>
        </FormSection>
      </TabsContent>
    </Tabs>
  </SettingsLayout>
</template>
