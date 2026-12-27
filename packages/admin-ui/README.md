# @flipozo/admin-ui

Backend-independent Vue 3 + Reka UI + Tailwind CSS v4 admin design system.

## Installation

```bash
pnpm add @flipozo/admin-ui
```

Peer dependency: `vue@^3.5.0`.

## CSS Setup (Tailwind CSS v4)

Import the design system theme and point Tailwind's `@source` at the package `dist`:

```css
@import 'tailwindcss';
@import '@flipozo/admin-ui/theme.css';
@source "../../node_modules/@flipozo/admin-ui/dist";
```

## Quick Start

Wrap your app shell in `<AdminUiProvider>` and `<AdminLayout>`:

```vue
<script setup lang="ts">
import { AdminLayout, AdminUiProvider, type AdminUiConfig } from '@flipozo/admin-ui'

const config: AdminUiConfig = {
  appName: 'My Admin',
  storageKey: 'my-admin',
  navigation: [{ id: 'dashboard', label: 'Dashboard', href: '/' }],
}
</script>

<template>
  <AdminUiProvider :config="config">
    <AdminLayout current-path="/">
      <slot />
    </AdminLayout>
  </AdminUiProvider>
</template>
```

## DataTable Preference Persistence

Pass an optional `storage-key` to `<DataTable>` to persist user preferences in `localStorage` under `flipozo:datatable:${storageKey}` (SSR-safe and guarded against storage/JSON errors). Page number, search, and filters are intentionally never persisted.

```vue
<DataTable
  storage-key="users-table"
  :persist-columns="true"
  :persist-sort="false"
  :columns="columns"
  :rows="rows"
  :get-row-id="(row) => row.id"
/>
```

- `storage-key` (`string`, optional): Enables persistence for `pageSize` (validated against `pageSizeOptions`).
- `persist-columns` (`boolean`, default `true`): Persists hidden column IDs when `storage-key` is set.
- `persist-sort` (`boolean`, default `false`): Persists `sortBy` and `sortDir` when enabled and the column has `sortable: true`.

Use a distinct key per application, account and table when dashboards share an origin. In server mode a restored size or sort resets the page to 1 and emits one `query-change`. Use that event to load rows and bind `v-model:page` and `v-model:page-size` to keep parent controls in sync.

## Dashboard locale

Set `locale` on the configuration passed to `AdminUiProvider` to format dates, times, chart values and order amounts across the dashboard. Pass a component-level `locale` to override it. Unsupported or invalid locale tags fall back to the next available setting, then `en-US`. The currency code remains separate. For example, `currency="EUR" locale="de-DE"` displays 1234.5 as 1.234,50 €.

Order details format ISO dates and timestamps, preserving custom text such as “Yesterday”. Date-only strings use the local calendar day. Locale changes affect presentation and leave input values intact.

## Media Library

Wrap `MediaLibraryView` in `AdminUiProvider`. Supply folders and assets from the application. The wrapper also discovers folders from existing assets. Filtering clears selections that leave the results.

```vue
<MediaLibraryView
  v-model="assets"
  v-model:folders="folders"
  :uploading="uploading"
  :upload-error="uploadError"
  :max-size-bytes="25 * 1024 * 1024"
  @upload="handleUpload"
  @delete-assets="handleDelete"
/>
```

The wrapper calls `handleUpload(files: File[], folder: string)`. Existing handlers that only take files still work. An empty folder means there is no destination configured. Set `uploading` immediately, clear the previous error, then update assets from the backend. On failure set `uploadError` before clearing `uploading` to keep files ready for retry. Without an upload listener the dialog reports that uploads are unavailable. To simulate uploads in a demo, supply a local handler like the one in the playground.

By default, edits, folder creation and deletion update local state. Pass a `MediaLibraryServer` as the `server` prop to wait for persistence. Its `save(id, patch)` returns the saved asset, `createFolder(name)` returns a folder, and `delete(ids)` resolves after deletion. Reject the promise to keep the dialog open for retry. In server mode these methods replace the local `createFolder` and `deleteAssets` events.

For folders that can be renamed, bind `v-model:folder-records` to an array of `{ id, name }` and use the ID in `asset.folder` and upload handlers. Existing name-based `v-model:folders` still works.

The standalone `MediaUploadDialog` emits a single `{ files, folder }` object and accepts `error`. Both APIs accept `accept` and `maxSizeBytes`. Quota is opt-in via `showQuota`, `usedBytes` and `quotaBytes`.

For a compact picker, `useMediaOperations` includes the filters, selection and view state of `useMediaLibrary`. It works without a page or provider.

```ts
import { ref } from 'vue'
import { useMediaOperations, type MediaAsset } from '@flipozo/admin-ui/media-library'

const assets = ref<MediaAsset[]>([])
const picker = useMediaOperations(assets)
const { filteredAssets, selectedIds, pending, saveError, deleteError, folderError } = picker
```

Use `picker.saveAsset(id, patch)`, `picker.deleteAssets(ids)` or `picker.createFolder(name)`. Each resolves to the saved asset, removed IDs or created folder on success, and `null` if skipped or unsuccessful. Only one operation can run at a time. Pass `{ server, folders, folderRecords }` as the second argument to supply a stable server adapter and writable folder refs. Replacing the adapter or disposing the calling scope discards late results. Local mode also accepts `onDeleteAssets` and `onCreateFolder` callbacks.

## Chats, coupons and orders

`ChatInboxView` keeps text and attachments in memory per conversation while mounted. Use stable IDs and key the inbox by account when changing accounts. The existing `send` event supplies `{ conversationId, text, attachments }` and clears the draft immediately. A standalone `MessageComposer` accepts `v-model:text` and `v-model:files`.

For retries, pass `:send-message="deliver"` to `ChatInboxView` or `MessageComposer`. This callback replaces the `send` event. The inbox passes a `ChatSendPayload`, and the standalone composer passes a `ComposerMessage` with `text` and `files`. Resolve the promise on acceptance and reject it on failure, including unsuccessful HTTP responses. Update the message list in the parent. Users can type the next draft while sending. They can retry or discard a failed message before sending the next one in that conversation. Pending and failed messages are held in memory for the lifetime of the inbox.

Keep message IDs stable and prepend older messages to the existing array. Set `loadingMessages` during the request. The list preserves the first visible message during history loads and follows new messages when within 48 pixels of the bottom.

`CouponFormView` accepts a stable `couponId` or `initialValue.id`. Use a different ID when switching coupons. Refreshes update untouched fields, and calling `reset()` on the component ref discards edits using the latest initial values. The `copyCode` and order `copy` events fire only on successful clipboard writes. Failed writes expose a read-only field for manual copying.

`OrderDetailsView` closes the notes editor and drops unsaved notes when `order.id` changes. The `update:notes` event passes the note first and the originating order ID second.

A nonblank `paymentStatus` takes precedence. Without one, a missing, negative or nonfinite `totalPaid` shows **Unknown** and hides the paid amount. Zero shows **Unpaid** and the actual zero. A positive payment below the order total shows **Partially paid**. A payment covering the total shows **Paid**. A supplied status never fills in a missing amount.

## Workflow builder

`FlowBuilderView` takes a `FlowDefinition` through `v-model`. Omit `preset` for the original Instagram editor. Supply a `FlowPreset` to use your own trigger and action identifiers, palette labels, initial values, variables, condition fields and inspector controls. An empty preset uses generic labels. Import `instagramFlowPreset` to extend the original settings.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { FlowBuilderView, type FlowDefinition, type FlowPreset } from '@flipozo/admin-ui/workflows'

const flow = ref<FlowDefinition>({
  id: 'invoice-reminder',
  name: 'Invoice reminder',
  active: false,
  nodes: [],
  edges: [],
})

const preset: FlowPreset = {
  triggers: [{ value: 'invoice_due', label: 'Invoice due' }],
  actions: [{ value: 'notify', label: 'Notify team' }],
  showKeywords: false,
  showActionValue: false,
  palette: { message: { label: 'Email customer' } },
  variables: [{ key: 'invoice_number', label: 'Invoice number' }],
  conditionFields: [{ value: 'balance', label: 'Outstanding balance' }],
  defaults: {
    message: { messageText: 'Invoice {{invoice_number}} is due.' },
    action: { actionType: 'notify', settings: { team: 'Billing' } },
  },
  fields: {
    action: [{ key: 'team', label: 'Team', type: 'text', when: 'notify' }],
  },
}
</script>

<template>
  <FlowBuilderView v-model="flow" :preset="preset" />
</template>
```

- Use stable, unique node and edge IDs. Change `flow.id` when opening a different workflow to reset selection and navigation.
- Defaults apply to new nodes. Existing trigger and action values remain visible even if the current preset omits them. Direct `variables` and `conditionFields` props override preset values.
- Custom fields store strings in `node.settings`. Use `text`, `textarea` or `select` with `options` containing `value` and `label`. The optional `when` matches a trigger or action identifier. Use distinct keys for settings that must remain independent.
- Dragging previews node positions and commits one change on release. Escape, pointer cancellation and loss of window focus cancel the gesture. Shift-drag selects a group.
- Conditions have independent Yes and No outputs. Adding a step uses a free output on the last node when available. Reconnecting replaces only the chosen output. Triggers are protected entry points.
- Handle `save` and `test-run` in the parent. The dashboard is responsible for persisting, validating and executing the workflow.

## Layout storage

`LayoutBuilderView` uses browser storage by default. To persist headers or footers on a server, provide a `BuilderStorage` adapter. The example assumes an endpoint that accepts and returns an array of layouts. A missing collection returns HTTP 404.

```ts
import { HEADER_BUILDER_CONFIG, type BuilderStorage } from '@flipozo/admin-ui/layout-builder'

const endpoint = (key: string) => '/api/layouts/' + encodeURIComponent(key)
const storage: BuilderStorage = {
  async load(key) {
    const response = await fetch(endpoint(key))
    if (response.status === 404) return null
    if (!response.ok) throw new Error('Could not load layouts')
    return response.json()
  },
  async save(key, layouts) {
    const response = await fetch(endpoint(key), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(layouts),
    })
    if (!response.ok) throw new Error('Could not save layouts')
  },
}
const config = { ...HEADER_BUILDER_CONFIG, storageKey: 'store-42:headers', storage }
```

Use `<LayoutBuilderView :key="config.storageKey" :config="config" />` with a distinct key for each site and layout kind. The server must authorize access and validate writes. Return `null` or an empty array for a new collection. Throw or reject on failure. A failed load blocks writes until a successful retry. A failed save leaves edits available. With `useLayoutBuilder`, check `loading`, `saving`, `loadError` and `saveError`, use `retryLoad()` after a read failure and await write actions.

`parseBuilderLayout(value, config)` returns a detached layout or throws. Imports and storage use the same checks for desktop and mobile rows, columns, catalog elements and IDs. Valid unversioned layouts gain `schemaVersion: 1` and the configured `kind` in memory. Saving or exporting writes that version. Unsupported versions and mismatched kinds are rejected.

## Settings forms

`SiteSettingsView` and `SocialLoginSettingsView` keep unsaved fields through a refresh. Use a unique Vue `:key` per account or site to start a fresh draft when switching accounts. Provider IDs must be unique and stable within an account.

Use the form buttons, the `actions` slot's `save` function or the component ref's `save()` method. Each goes through native form validation. Bind `:saving` and `:errors` for asynchronous saves. Set `saving` immediately in the save handler and clear old errors. On success, apply the saved data to the props. On failure, set an error before clearing `saving`. A general error such as `{ form: 'Save failed' }` also signals failure. Display general errors in the parent. Without a pending state or errors, the form treats the save as synchronous.

Never supply stored login secrets to the component. Use `hasClientSecret` for existing credentials. A blank `clientSecret` in the payload means keep the existing value. A successful save clears submitted secrets. A failed request preserves them for retry.

Omitted site option lists use the package defaults. An explicit empty list blocks submission until options arrive. Saved choices outside the available lists require a replacement.

For an individual settings page, import `BrandingSettings`, `StoreFormattingSettings` or `ContentWidthSettings` from `@flipozo/admin-ui`. Each has its own form and emits only its section’s fields. Branding saves the name and support email. Logo and favicon changes use separate `upload-asset` and `remove-asset` events. Use `SiteSettingsView` when all sections should save together.

```vue
<BrandingSettings
  :model-value="branding"
  :saving="saving"
  :errors="errors"
  @save="saveBranding"
  @upload-asset="uploadAsset"
  @remove-asset="removeAsset"
/>
```

## Navigation and upload previews

Use a distinct `AdminUiConfig.storageKey` per account. Changing it reloads the collapsed preference and closes the mobile sidebar. Missing or inaccessible preferences default to an expanded sidebar. Give every `SettingsLayout` section a unique ID across the full tree. Both desktop and mobile navigation expand the active section's ancestors.

`FileUpload` and `MediaCard` own their temporary preview URLs. Apply emitted model changes synchronously to retain local previews. Replace them with uploaded URLs when ready. The parent remains responsible for URLs it creates.

## Payment gateway forms

Use the arrow keys on a gateway handle or the move buttons to change checkout order. Apply the ordered ID array from `reorder` to the parent’s `gateways` and persist it in the dashboard.

`PaymentGatewayCredentials` and `PaymentGatewayCustomization` follow the same `saving` and `errors` contract as the settings forms. Their exposed `submit()` methods and the header and form buttons share validation and prevent duplicate saves. Refreshes update untouched fields while preserving edits for the active gateway and mode. Switching gateways or credential tabs starts a fresh draft.

Use `saved: true` for an existing secret and omit the secret from `values`. Keep the stored secret when a submitted value is blank. Failed saves retain new secrets for retry. Successful saves clear the submitted secret unless the user has since edited it.

## Content media and copying

For persistent media, use `<MediaCard managed :model-value="urls" @select="upload" @remove="remove" />`. The parent receives files or a removal index and updates the URLs after success. Local preview mode uses temporary browser URLs. Do not store those URLs or share them beyond the lifetime of the card.

`CopyButton` emits `copy` after the clipboard write succeeds and `error` on failure. Set `manual-fallback` to show a selectable field on failure for non-sensitive values. `PublishingCard` exposes these events as `copy-url` and `copy-error`.

## Migrating the installer

`ScriptInstallerView` and `InstallerConfig` have been removed. Keep credentials, validation, requests and the configuration type in the application. Compose the wizard with the installer exports. The application controls the 1-based step and progress from 0 to 100. The optional summary slot adds a sidebar.

```vue
<InstallerShell v-model:current-step="step" :steps="steps" :progress="progress" :busy="running">
  <InstallerRequirementsList v-if="step === 1" :items="checks" @recheck="checkRequirements" />
  <InstallerTaskList v-else :tasks="tasks" :error="error" />
  <template #footer>
    <Button :loading="running" @click="continueSetup">Continue</Button>
  </template>
</InstallerShell>
```

## Exports & Subpath Entry Points

- `@flipozo/admin-ui` — full barrel (UI primitives, layouts, features, composables, formatters, and types)
- `@flipozo/admin-ui/layouts` — `AdminLayout`, `AuthLayout`, `SettingsLayout`
- `@flipozo/admin-ui/charts` — `LineChart`, `BarChart`, `DonutChart`, `FunnelChart`, `SparklineChart`
- `@flipozo/admin-ui/data-table` — `DataTable`, `DataTableToolbar`, `DataTableFilterTabs`, `DataTableColumns`, `DataTableSort`, `DataTablePagination` and table types
- `@flipozo/admin-ui/media-library` — `MediaLibraryView`, `useMediaLibrary`, `useMediaOperations`, `MediaQuotaBar`, `MediaToolbar`, `MediaGrid`, `MediaList`, `MediaInspectorSheet`, `MediaUploadDialog` and media types
- `@flipozo/admin-ui/installer` — `InstallerShell`, `WizardStepper`, `InstallerRequirementsList`, `InstallerTaskList`, `InstallerSummaryCard` and installer types
- `@flipozo/admin-ui/commerce` — `CreateOrderView`, `OrderDetailsView`, `CouponFormView`, `ProductPicker`, `CustomerPicker`, `OrderItems`, `OrderTotals`, `OrderLabels`, `CouponCode`, `CouponDiscount`, `CouponRestrictions`, `CouponSchedule` and commerce types
- `@flipozo/admin-ui/layout-builder` — `LayoutBuilderView`, presets, `useLayoutBuilder`, `parseBuilderLayout`, `LAYOUT_SCHEMA_VERSION`, `BuilderStorage` and other types
- `@flipozo/admin-ui/communication` — `ChatInboxView`, `ConversationList`, `MessageBubble`, `MessageComposer`, `AttachmentChip`
- `@flipozo/admin-ui/workflows` — `FlowBuilderView`, `FlowNodeCard`, `ConditionBuilder`, `VariablePicker`, `ZoomControls`, `autoLayoutFlow`, `bezierPath`, `snapValue`, `instagramFlowPreset` and workflow types
- `@flipozo/admin-ui/theme.css` — full Tailwind v4 `@theme inline` + bundled Inter Variable font + tokens + base styles
- `@flipozo/admin-ui/fonts.css` — opt-in bundled `@fontsource-variable/inter` `@font-face` rules
- `@flipozo/admin-ui/tokens.css` — raw `--admin-*` CSS custom properties
- `@flipozo/admin-ui/base.css` — base element styles
- `@flipozo/admin-ui/SKILL.md` — AI/developer design-system guide

## Architecture

```
src/
├── components/      # Shared UI primitives (ui/, admin/, navigation/, charts/)
├── layouts/         # Shell & page layouts (AdminLayout, AuthLayout, SettingsLayout)
├── features/        # Self-contained domain features (media-library, installer, commerce, layout-builder, communication, workflows)
├── composables/     # Shared Vue composables (useAdminUi, useSidebar, useToast)
├── lib/             # Shared utilities (cn, dates, escapeHtml, formatters, navigation, sanitize)
├── providers/       # AdminUiProvider
├── styles/          # Design tokens and base CSS
├── types/           # Shared TypeScript interfaces
└── index.ts         # Root barrel export
```

Features consume shared `components/`, `layouts/`, `composables/`, `lib/`, and `types/` directly and never import from the root `index.ts` barrel, preventing circular dependencies and enabling per-feature tree shaking.

## License

MIT
