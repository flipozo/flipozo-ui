<script setup lang="ts">
import { computed, ref } from 'vue'
import { ChevronRight } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import PaymentGatewaysList from './PaymentGatewaysList.vue'
import PaymentGatewayCredentials from './PaymentGatewayCredentials.vue'
import PaymentGatewayCustomization from './PaymentGatewayCustomization.vue'
import type {
  PaymentGatewayItem,
  PaymentGatewaySubView,
  SaveCredentialsPayload,
  SaveCustomizationPayload,
} from './types'

const props = withDefaults(
  defineProps<{
    gateways: PaymentGatewayItem[]
    selectedId?: string | null
    subView?: PaymentGatewaySubView
    saving?: boolean
    activationBusy?: boolean
    errors?: Record<string, string>
    uploadError?: string | null
  }>(),
  {
    selectedId: null,
    subView: 'credentials',
    saving: false,
    activationBusy: false,
    errors: () => ({}),
    uploadError: null,
  },
)

const emit = defineEmits<{
  select: [id: string]
  back: []
  'open-design': [id: string]
  'back-to-gateway': [id: string]
  reorder: [ids: string[]]
  'toggle-activation': [id: string, enabled: boolean]
  'save-credentials': [id: string, payload: SaveCredentialsPayload]
  'save-customization': [id: string, payload: SaveCustomizationPayload]
  'upload-logo': [id: string, file: File]
}>()

defineSlots<{
  'header-actions'?: (props: {
    gateway: PaymentGatewayItem
    subView: PaymentGatewaySubView
    saving: boolean
  }) => unknown
}>()

const credentialsRef = ref<InstanceType<typeof PaymentGatewayCredentials> | null>(null)
const customizationRef = ref<InstanceType<typeof PaymentGatewayCustomization> | null>(null)

const selectedGateway = computed(() =>
  props.selectedId ? (props.gateways.find((gw) => gw.id === props.selectedId) ?? null) : null,
)

function triggerActiveSave() {
  if (props.subView === 'customization') {
    customizationRef.value?.submit()
  } else {
    credentialsRef.value?.submit()
  }
}
</script>

<template>
  <div class="space-y-4">
    <PaymentGatewaysList
      v-if="!selectedGateway"
      :gateways="gateways"
      @select="emit('select', $event)"
      @reorder="emit('reorder', $event)"
    />

    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-1.5 text-sm">
          <button
            type="button"
            class="cursor-pointer font-semibold text-foreground transition-colors hover:text-muted-foreground"
            @click="emit('back')"
          >
            Payment Settings
          </button>
          <ChevronRight class="size-4 text-muted-foreground" aria-hidden="true" />
          <span class="font-medium text-muted-foreground">{{ selectedGateway.name }}</span>
        </div>

        <div class="flex flex-wrap items-center gap-4">
          <label class="flex items-center gap-2.5 text-sm font-medium text-foreground">
            <span>Payment Activation</span>
            <Switch
              :model-value="selectedGateway.enabled"
              :disabled="activationBusy"
              :aria-label="`Toggle ${selectedGateway.name} activation`"
              @update:model-value="emit('toggle-activation', selectedGateway.id, Boolean($event))"
            />
          </label>

          <slot
            name="header-actions"
            :gateway="selectedGateway"
            :sub-view="subView"
            :saving="saving"
          >
            <Button
              type="button"
              size="sm"
              shortcut="⌘S"
              :loading="saving"
              @click="triggerActiveSave"
            >
              Save
            </Button>
          </slot>
        </div>
      </div>

      <PaymentGatewayCredentials
        v-if="subView === 'credentials'"
        :key="'credentials-' + selectedGateway.id"
        ref="credentialsRef"
        :gateway="selectedGateway"
        :saving="saving"
        :errors="errors"
        @open-design="emit('open-design', selectedGateway.id)"
        @save="emit('save-credentials', selectedGateway.id, $event)"
      />

      <PaymentGatewayCustomization
        v-else
        :key="selectedGateway.id"
        ref="customizationRef"
        :errors="errors"
        :gateway="selectedGateway"
        :saving="saving"
        :upload-error="uploadError"
        @back-to-gateway="emit('back-to-gateway', selectedGateway.id)"
        @save="emit('save-customization', selectedGateway.id, $event)"
        @upload-logo="emit('upload-logo', selectedGateway.id, $event)"
      />
    </template>
  </div>
</template>
