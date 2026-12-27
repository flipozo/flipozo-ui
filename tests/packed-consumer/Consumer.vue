<script setup lang="ts">
import { ref } from 'vue'
import {
  EditorLayout,
  PublishingCard,
  MediaCard,
  TaxonomyCard,
  SeoCard,
  type PublishingStatusOption,
  type TaxonomyGroup,
} from '@flipozo/admin-ui/content'
import {
  Button,
  SiteSettingsView,
  BrandingSettings,
  StoreFormattingSettings,
  ContentWidthSettings,
  type SaveBrandingSettingsPayload,
  SocialLoginSettingsView,
  getSidebarLinkClass,
  type SiteSettingsData,
  type SaveSiteSettingsPayload,
  type SocialProviderConfig,
  type SaveSocialLoginPayload,
} from '@flipozo/admin-ui'
import {
  DataTable,
  type DataTableColumn,
  type DataTableQueryState,
} from '@flipozo/admin-ui/data-table'
import { LineChart, BarChart, type ChartDatum } from '@flipozo/admin-ui/charts'
import {
  MediaLibraryView,
  useMediaOperations,
  type MediaAsset,
} from '@flipozo/admin-ui/media-library'
import {
  InstallerShell,
  InstallerRequirementsList,
  InstallerTaskList,
  type InstallerStep,
} from '@flipozo/admin-ui/installer'

import {
  ChatInboxView,
  MessageComposer,
  type ChatSendPayload,
  type ComposerMessage,
} from '@flipozo/admin-ui/communication'
import {
  CouponFormView,
  OrderDetailsView,
  PaymentGatewaysView,
  type OrderDetailsData,
} from '@flipozo/admin-ui/commerce'
import {
  LayoutBuilderView,
  HEADER_BUILDER_CONFIG,
  parseBuilderLayout,
  type BuilderStorage,
  type BuilderConfig,
} from '@flipozo/admin-ui/layout-builder'

import {
  FlowBuilderView,
  instagramFlowPreset,
  type FlowDefinition,
  type FlowPreset,
} from '@flipozo/admin-ui/workflows'
const customPreset: FlowPreset = {
  triggers: [{ value: 'invoice_created', label: 'Invoice created' }],
  actions: [{ value: 'notify', label: 'Notify' }],
  defaults: {
    message: { messageText: 'New invoice' },
    trigger: { triggerType: 'invoice_created' },
  },
  fields: { action: [{ key: 'recipient', label: 'Recipient', when: 'notify' }] },
}
const workflow = ref<FlowDefinition>({
  id: 'example',
  name: 'Invoice',
  nodes: [],
  edges: [],
  active: false,
})
const storage: BuilderStorage = {
  load: async () => null,
  async save(_key, layouts) {
    for (const layout of layouts) parseBuilderLayout(layout, HEADER_BUILDER_CONFIG)
  },
}
const config: BuilderConfig = { ...HEADER_BUILDER_CONFIG, storage }
const conversation = ref<string | number>()
async function deliver(payload: ChatSendPayload) {
  conversation.value = payload.conversationId
}
async function sendStandalone(message: ComposerMessage) {
  destination.value = message.text
}
const order = ref<OrderDetailsData>()
function updateNotes(notes: string, orderId: string) {
  if (order.value?.id === orderId) order.value.notes = notes
}
const site: SiteSettingsData = { brandName: 'Example' }
const providers: SocialProviderConfig[] = []
const savedSite = ref<SaveSiteSettingsPayload>()
const savedLogin = ref<SaveSocialLoginPayload>()
const statuses: PublishingStatusOption[] = [{ value: 'draft', label: 'Draft' }]
const groups: TaxonomyGroup[] = []
const media = ref<string[]>([])
const linkClass: string = getSidebarLinkClass({ active: true, submenu: true })
const assets = ref<MediaAsset[]>([])
const { filteredAssets } = useMediaOperations(assets)
const series: ChartDatum[] = [{ label: 'First', value: 1234.5 }]
const savedBranding = ref<SaveBrandingSettingsPayload>()
const columns: DataTableColumn<MediaAsset>[] = [{ id: 'name', header: 'File', accessorKey: 'name' }]
const query = ref<DataTableQueryState>()
const destination = ref('')
const step = ref(1)
const steps: InstallerStep[] = [
  { id: 'checks', title: 'Requirements', description: 'Check the server' },
  { id: 'finish', title: 'Install', description: 'Review the results' },
]
function upload(files: File[], folder: string) {
  if (files.length) destination.value = folder
}
</script>

<template>
  <a href="/settings" :class="linkClass">Settings</a>
  <FlowBuilderView v-model="workflow" :preset="customPreset" />
  <FlowBuilderView v-model="workflow" :preset="instagramFlowPreset" />
  <LayoutBuilderView :config="config" />
  <ChatInboxView
    :active-conversation-id="null"
    :conversations="[]"
    :messages="[]"
    @send="conversation = $event.conversationId"
  />
  <ChatInboxView
    :active-conversation-id="null"
    :conversations="[]"
    :messages="[]"
    :send-message="deliver"
  />
  <MessageComposer :send-message="sendStandalone" />
  <CouponFormView :coupon-id="0" :initial-value="{ id: 0, code: 'SAVE' }" />
  <OrderDetailsView v-if="order" :order="order" locale="de-DE" @update:notes="updateNotes" />
  <PaymentGatewaysView :gateways="[]" />
  <BrandingSettings :model-value="site" @save="savedBranding = $event" />
  <StoreFormattingSettings :model-value="site" />
  <ContentWidthSettings :model-value="site" />
  <LineChart :data="series" locale="fr-FR" />
  <BarChart :data="series" :loading="!filteredAssets.length" />
  <SiteSettingsView :model-value="site" @save="savedSite = $event" />
  <SocialLoginSettingsView enabled :providers="providers" @save="savedLogin = $event" />
  <EditorLayout>
    <SeoCard meta-title="" meta-description="" />
    <template #sidebar>
      <PublishingCard status="draft" slug="welcome" :status-options="statuses" />
      <TaxonomyCard :groups="groups" />
      <MediaCard managed :model-value="media" />
    </template>
  </EditorLayout>
  <DataTable
    :rows="assets"
    :columns="columns"
    :get-row-id="(row) => row.id"
    mode="server"
    @query-change="query = $event"
  >
    <template #cell-name="{ row }">{{ row.name }}</template>
  </DataTable>
  <MediaLibraryView v-model="assets" @upload="upload">
    <template #asset-actions="{ asset }">{{ asset.name }}</template>
  </MediaLibraryView>
  <InstallerShell v-model:current-step="step" :steps="steps" :progress="step * 50">
    <InstallerRequirementsList v-if="step === 1" :items="[]" />
    <InstallerTaskList v-else :tasks="[]" />
    <template #footer>
      <Button v-if="step === 1" @click="step = 2">Continue</Button>
    </template>
  </InstallerShell>
</template>
