# Changelog

## Unreleased

- **PaymentGatewaysList (`@flipozo/admin-ui/commerce`)**: Removed the visible up/down chevron move buttons so only the drag handle is displayed (drag-and-drop and arrow-key reordering on the handle remain supported).

## 0.2.0 (2026-12-27)

- **Site settings** (`@flipozo/admin-ui`) now include three standalone forms. `BrandingSettings`, `StoreFormattingSettings` and `ContentWidthSettings` each emit `save` with only their own fields. `SiteSettingsView` keeps its combined save payload. Light logos, dark logos and favicons share one image field and use the existing `upload-asset` and `remove-asset` events.
- **Media library** (`@flipozo/admin-ui/media-library`) now exports `useMediaOperations` for pickers and editors. It combines filtering and selection with `saveAsset`, `deleteAssets` and `createFolder` without requiring `MediaLibraryView` or `AdminUiProvider`. It tracks pending requests, blocks overlapping operations and exposes errors for retry. Server-backed changes apply only after confirmation. Late responses are ignored when the server adapter changes or the calling scope is disposed.
- **Dashboard locale** now updates date and time controls, chart labels and tooltips, and order dates and amounts when `AdminUiConfig.locale` changes. A component’s `locale` takes precedence. Invalid or unsupported tags fall back to the dashboard locale, then `en-US`. Order details format ISO dates and timestamps while preserving custom labels such as “Yesterday”.
- **LineChart and BarChart** (`@flipozo/admin-ui/charts`) now share headers, loading and empty states, axis formatting, escaped tooltips and screen reader tables. Each chart keeps its own drawing logic.
- **Workflow builder (`@flipozo/admin-ui/workflows`)**
  - **Navigation.** Panning, zooming, Fit view, visible nodes and the minimap now share one viewport module. Wheel zoom keeps the point under the cursor fixed. Fit view can zoom below 25% to show large workflows.
  - **Gestures.** Escape, pointer cancellation or loss of window focus cancels a drag, box selection or unfinished connection. Dragging one or more nodes previews their positions and emits a single `update:modelValue` on release.
  - **Graph edits.** The canvas and settings panel now apply the same connection rules. Reconnecting Yes or No preserves the other branch. Adding a step leaves occupied outputs intact. Deleting a node removes all its connections. Triggers remain protected entry points.
  - **Presets.** Pass a `FlowPreset` to `FlowBuilderView` to customize triggers, actions, defaults, palette labels, variables and condition fields. Custom text, textarea and select fields store values in `node.settings`. Omit `preset` to keep the original Instagram editor or import `instagramFlowPreset` to extend it. Existing trigger and action identifiers remain visible when switching presets.
- **Chat delivery** in `ChatInboxView` and `MessageComposer` now accepts an optional async `sendMessage` callback. When supplied, it replaces the `send` event. Rejected sends retain text and attachments for retry or discard. Late responses leave newer drafts intact.
- **Chat history** keeps the first visible message in place when older messages load. New replies scroll into view only when the reader is near the bottom.
- **CouponFormView** refreshes untouched fields while preserving edits to the same coupon. Changing `couponId` or `initialValue.id` starts a new draft. Call `reset()` to discard edits and restore the latest values.
- **Clipboard actions** in `CouponFormView` and `OrderDetailsView` now use `CopyButton` for coupon codes, license keys and customer emails. The `copyCode` and `copy` events fire only after a successful write. Failed writes reveal a read-only field for manual copying.
- **FileUpload** and **MediaCard** release temporary preview URLs on replacement, removal, rejected updates and unmount. Each control revokes only URLs it created.
- **Sidebar preferences** reload when `AdminUiConfig.storageKey` changes. Switching accounts closes the mobile sidebar. The desktop sidebar defaults to expanded when the new key has no readable preference.
- **SettingsLayout** now renders every level of the same navigation tree on desktop and mobile and keeps the active section’s ancestors expanded.
- **PaymentGatewaysList** supports dragging, arrow keys and touch-friendly move buttons. Each method emits the same ordered IDs through `reorder` and announces the new position. Keyboard focus stays on the moved gateway.
- **Chat drafts** stay with their conversation while `ChatInboxView` is mounted. Switching back restores text and attachments. The `send` payload now includes `conversationId`, and standalone `MessageComposer` instances support `v-model:text` and `v-model:files`.
- **Order notes** reset when `order.id` changes, preventing unsaved notes from carrying over to another order. `OrderDetailsView` now emits `update:notes` with the note text first and the originating order ID second.
- **Order payments** respect an explicit `paymentStatus`. Otherwise, missing or invalid `totalPaid` shows **Unknown**, zero shows **Unpaid**, and positive amounts show **Partially paid** or **Paid** based on the order total. The summary hides missing amounts and displays a reported zero.
- **Layout storage** defaults to browser storage. Set `BuilderConfig.storage` to a `BuilderStorage` adapter for server persistence. `useLayoutBuilder` confirms saves only after a successful write, keeps edits available after a failure and blocks writes after a failed load until `retryLoad()` succeeds.
- **Layout validation** uses `parseBuilderLayout` for imports and stored layouts. It checks device rows, columns, element types and IDs, rejects unsupported versions and mismatched layout kinds, and upgrades valid unversioned layouts to schema version 1 on save or export.
- **Payment gateway forms** preserve edits during refreshes and update untouched fields. Header and form actions share validation and prevent duplicate saves. Failed saves retain new secrets for retry. Switching gateways or live/test tabs clears the credential draft.
- **Settings forms** now preserve edits during refreshes, keep new login secrets available after failed saves, and use the same validation for all save actions. Site settings respect custom options. Labels identify individual fields and branding actions.
- **MediaCard** supports parent-managed uploads and removals with `managed`. Local previews release their temporary URLs on removal, replacement and unmount.
- **CopyButton** and **PublishingCard** report clipboard success only after a completed write. Permalinks support manual copying when the clipboard is unavailable.
- **Package verification** now checks the packed `/communication`, `/layout-builder` and `/content` entry points, order and gateway views, settings views, public types and `getSidebarLinkClass` in a separate Vue app.

- **Settings Views (`@flipozo/admin-ui`)**:
  - Added reusable, backend-agnostic `SiteSettingsView` (`Brand Name`, `Support Email`, Light/Dark logo & Favicon upload/remove, `Checkout Currency`, `Number Format`, `Currency Formatting`, `Content width`) with `SiteSettingsData` and `SaveSiteSettingsPayload` types, configurable props (`contentWidthOptions`, `logoAccept`, `faviconAccept`, `brandNamePlaceholder`, `supportEmailPlaceholder`, `saveLabel`, `showTopActions`), 3-column grid (`md:col-span-2` fields), `flex flex-col gap-4 p-5`, and Reka UI `<Separator />` dividers.
  - Added reusable, backend-agnostic `SocialLoginSettingsView` (`src/features/auth-settings/social-login/`) with bundled SVG logos (`google.svg`, `instagram.svg`, `facebook.svg`, `github.svg`), `KeyRound` fallback icon and `#provider-icon` / `#provider-extra` slots for unlimited custom providers, master toggle, per-provider `Ready` / `Not set up yet` status badges, write-only secret inputs cleared on mount and save, `Redirect URL` copy bar (`px-3 py-1.5`), and `showTopActions` support.
  - Wired both views into `apps/playground/src/pages/Settings.vue` with top-bar `⌘S Save` in `SettingsLayout`'s `#actions` slot, nested routes (`/settings/site-settings`, `/settings/login/social-login`, `/settings/payments`), 4 demo social login providers (`Google`, `Instagram`, `Facebook`, `GitHub`), and unit tests in `tests/settings-views.test.ts`.
- **Navigation, SettingsLayout & CopyButton (`@flipozo/admin-ui`)**:
  - Added `getSidebarLinkClass` (`sidebarLinkClass.ts`) and exposed computed `linkClass` in the `#nav-link` slot across `SidebarLink`, `SidebarGroup`, and `SidebarSubMenu`; simplified `apps/playground/src/App.vue` to reuse it.
  - Updated `SidebarGroup`, `SidebarSubMenu`, and `SettingsLayout` so active dropdown parents keep `bg-sidebar-accent` while active submenu children show only the left `h-5 w-[2px]` pill with aligned `before:top-2 before:bottom-2` (`1.5` in `SettingsLayout`) tree lines.
  - Switched `SettingsLayout` groups to accordion behavior so opening one dropdown closes sibling groups.
  - Updated `CopyButton` icon-only mode to use `min-h-0 p-1` (`4px` padding, removing `min-h-8`).
- **Content Editor Module (`@flipozo/admin-ui` & `@flipozo/admin-ui/content`)**:
  - Added reusable, backend-agnostic editor cards: `EditorLayout`, `PublishingCard`, `MediaCard`, `TaxonomyCard`, and `SeoCard` with shared `PublishingStatusOption` and `TaxonomyGroup` types.
  - Added the `./content` subpath export in `packages/admin-ui/package.json` and `vite.config.ts`, and added unit tests in `tests/content-cards.test.ts`.
  - Migrated `PageForm.vue`, `PostForm.vue`, and the new `ProductForm.vue` in `apps/playground` to share these cards.
- **Playground (`ProductForm.vue`)**:
  - Added a unified Add / Edit Product page (`/products/create`, `/products/:id/edit`) with `MoveLeft` back icon, `14px` title, `#id` (`12px`), `StatusBadge`, `12px` medium underline tabs, `Short description` word counter, `Long Description` (`TextEditor`), `Pricing` card (`Simple`/`Variable`, `Subscription` with `Additional display prices` — `Compare at price`, `Interval *`, `Trial Days`, `Enable installment payment`, `Setup fee` — collapsible `SKU`), `Inventory Management`, `Downloadable Asset(s)`, and shared sidebar cards.
  - Converted **Products** in `apps/playground/src/config/admin.ts` to a dropdown (`All Products`, `Add Product`) and wired `Products.vue` to navigate to the new form page.
- **TextEditor (`TextEditorToolbar`)**:
  - Changed the `Text style` select trigger from fixed `w-[124px]` to `w-auto whitespace-nowrap` so its width adapts to the selected option label.
- **Dependencies**:
  - Upgraded `reka-ui` from `3.0.0-alpha.1` to `3.0.0-alpha.2` (porting the remaining `v2.13.0` fixes to `v3`).

## 0.1.9 (2026-12-26)

- **Payment Settings (`@flipozo/admin-ui` & `@flipozo/admin-ui/commerce`)**:
  - Added the reusable, backend-agnostic 3-view `PaymentGatewaysView` module (`PaymentGatewaysList`, `PaymentGatewayCredentials`, `PaymentGatewayCustomization`, `defaultLogos`, `types`) with zero `@inertiajs/vue3` or fetch dependencies.
  - View 1 renders draggable gateway cards with Reka UI drag-handle `<Tooltip>`, `Active`/`Disabled` badges, and HTML5 drag-and-drop reordering (`reorder`).
  - View 2 renders Live/Test/Sandbox mode status, underline tabs that clear secret fields and reset visibility, `Eye`/`EyeOff` toggles, optional Plan Price IDs, notes, and Webhook URL copy bar.
  - View 3 renders `Checkout Label`, `Checkout Logo` upload/remove with inline error display, and `Checkout Instructions` / `Thank you page Instruction` `TextEditor`s with `Info` tooltips.
  - Bundled crisp default SVG logos (`PayPal.svg`, `Razorpay.svg`, `Stripe.svg`) via `PAYMENT_GATEWAY_DEFAULT_LOGOS` / `resolveGatewayLogo`, added `src/vite-env.d.ts`, and wired an interactive Razorpay/PayPal/Stripe demo inside `apps/playground/src/pages/Settings.vue` with `toast.success` reorder feedback.
  - Added `tests/payment-gateways.test.ts` covering list badges/selection, Live/Test tabs, secret masking, webhook URL, customization logo removal, and navigation emits.
- **Tooltip (`TooltipContent`)**:
  - Removed `shadow-sm` and updated the background and arrow caret from white (`bg-popover` / `fill-popover`) to slightly off-white (`#f8f9fb`).
- **Media Library (`@flipozo/admin-ui/media-library`)**:
  - **Upload integration required.** `MediaLibraryView` now shows a configuration error when no `@upload` handler is connected. Supply starter folders from your application. The handler receives `(files, folder)` and existing files-only handlers still work. Set `uploadError` before clearing `uploading` to keep files available for retry.
  - Added the optional `server` prop for saving metadata, deleting assets and creating folders. The library waits for each operation to succeed before updating the model. Failed requests keep the dialog open for retry.
  - Added `v-model:folder-records` for stable folder IDs. Renaming a folder preserves the selection, and a folder named “All” can be selected independently. Existing name-based `v-model:folders` bindings still work.
  - Exported `useMediaLibrary` for reusable search, filtering and selection. Filtering removes hidden assets from bulk actions. Refreshing an asset preserves unsaved edits in the inspector.
  - Split `MediaLibraryView` into focused, backend-agnostic components: `MediaQuotaBar`, `MediaToolbar`, `MediaGrid`, `MediaList`, `MediaInspectorSheet`, and `MediaUploadDialog` with shared `types.ts` (`MediaKind`, `MediaAsset`, `MediaViewMode`) and `helpers.ts`.
  - Refactored `MediaLibraryView` to hide the storage quota bar by default (`showQuota: false`, `quotaBytes: null`), support optional server-provided `usedBytes` and `loading`, and expose `#toolbar-extra`, `#quota`, and `#asset-actions` slots.
  - Added private-asset handling in `MediaInspectorSheet` (hiding Download, Copy, and URL input when `asset.url` is empty) and added destination folder selection in `MediaUploadDialog`.
  - Added `tests/media-library.test.ts` and documented `@flipozo/admin-ui/media-library` usage in `SKILL.md`.
- **DataTable (`@flipozo/admin-ui/data-table`)**:
  - Added a dedicated entry point for the table, toolbar, pagination and table types. Exported `DataTableFilterTabs`, `DataTableSort` and `DataTableColumns` for custom toolbar layouts.
  - Client-side tables now move to the nearest valid page when the requested page is out of range. Server-side tables clear stale selections when the parent changes the page or page size.
  - Restored saved visibility and sorting when columns load asynchronously. The table drops invalid preferences when the column definitions change and synchronizes restored settings with server queries.
  - Added optional client-side preference persistence (`storageKey`, `persistColumns` default `true`, `persistSort` default `false`) stored in `localStorage` under `flipozo:datatable:${storageKey}` with SSR/error guards, `pageSizeOptions` validation, column/sort sanitization, `server`-mode `query-change` sync, and dynamic `storageKey` re-hydration (`DataTablePersistedState`).
  - Refactored `DataTable` into a self-contained module at `packages/admin-ui/src/components/admin/data-table/` (`DataTable.vue`, `DataTableToolbar.vue`, `DataTablePagination.vue`, `useDataTableQuery.ts`, `useDataTableSelection.ts`, `useDataTablePersistence.ts`, `index.ts`) with zero breaking changes to public exports.
  - Added 8 persistence tests in `tests/datatable-persistence.test.ts`, documented `storage-key` usage in `packages/admin-ui/README.md`, and wired `storage-key` into `DataTableShowcase.vue`.
  - Fixed the initial mount animation on the `DataTableToolbar` sliding active filter pill by styling the active tab immediately until measured, gating `transition-[transform,width,height,opacity] duration-200 ease-out motion-reduce:transition-none` behind `indicatorReady` (flipped on `requestAnimationFrame` only after measuring an active button), switching to GPU-composited `transform: translate3d(...)`, and tracking container resizes with `ResizeObserver`.
- **Installer (`@flipozo/admin-ui/installer`)**:
  - Exported `WizardStepper` and `WizardStep` for reuse in other wizards. The stepper keeps the current step in range when steps change and blocks navigation while busy.
  - `InstallerShell` now shows an empty state when no steps are available and uses the full width when the summary slot is omitted.
  - Replaced mock-coupled `ScriptInstallerView` with composable, zero-mock, backend-agnostic primitives: `InstallerShell`, `InstallerRequirementsList`, `InstallerTaskList`, and `InstallerSummaryCard`.
  - Exported `InstallerStep`, `InstallerRequirement` (adding `'failed'`), and `InstallerTask` (adding `'failed'`, optional `duration`, and optional `error`) from `features/installer/types.ts`.
  - Moved all demo defaults and `setTimeout` / `setInterval` simulation out of `@flipozo/admin-ui` and into `apps/playground/src/pages/ScriptInstaller.vue`.
  - Updated `new-components.test.ts` and documented `@flipozo/admin-ui/installer` usage in `SKILL.md`.
- **Commerce (`@flipozo/admin-ui/commerce`)**:
  - Added `ProductPicker` and `CustomerPicker` with local filtering, remote search and loading states.
  - Shared `OrderItems`, `OrderTotals` and `OrderLabels` across order creation and details. Both views use the same rules for adding and removing labels and preventing duplicates.
  - Exported `CouponCode`, `CouponDiscount`, `CouponRestrictions` and `CouponSchedule` so applications can compose their own coupon forms.
- **Navigation, Editing & Accessibility**:
  - `AppSidebar` now shares menu links and group behavior across desktop and mobile. Open groups follow route and permission changes.
  - Added a `#toolbar` slot and `EditorControls` type to `TextEditor`. Link and color actions preserve the text selection. Pasted HTML and source edits follow the same formatting, link and image rules.
  - Added `closeOnConfirm` to `ConfirmDialog`. Set it to `false` to let the application close the dialog after a successful request.
  - Added screen reader announcements for table pagination, wizard steps and installation task status. Added accessible names for progress bars and associated media fields with their labels.
- **Tailwind v4 Class Cleanup**:
  - Merged 318 equal `h-* w-*` / `w-* h-*` utility pairs into Tailwind v4 `size-*` shorthands across 82 components in `@flipozo/admin-ui` (including `Alert` `size-4`/`size-6` and `Button` `size-9`).
  - Removed redundant `flex-row` fallback in `MessageBubble.vue` while preserving intentional overrides on `CardHeader`, `SheetFooter`, and `<svg>`.

## 0.1.8 (2026-12-25)

- **Navigation & Command Palette**:
  - Restyled the `AppHeader` command palette trigger to a borderless muted pill with a `/` keycap and switched the `CommandPalette` global shortcut from `Ctrl+K` / `⌘K` to `/` (ignoring modifier keys and editable inputs).
- **UI & Admin Components**:
  - `ThumbRating`: Styled Yes (`up`) with green/success and No (`down`) with red/destructive colors in both default and selected states.
  - `ConfirmDialog`: Updated the `AlertCircle` icon badge to use `bg-destructive-subtle text-destructive` for `destructive` confirmations.
  - `Combobox`: Removed the `<Check>` tick indicator and highlighted selected items with `data-[state=checked]:bg-muted` and medium font weight.
  - `DataTable` & `DataTableToolbar`: Removed column-header sort buttons/icons so sorting works exclusively via the toolbar sorting button across all tables, and added **Clear sort** to the table toolbar so users can restore the original row order without losing their search or filters.
- **Feature Views (`MediaLibraryView` & `CouponFormView`)**:
  - `MediaLibraryView`: Fixed grid-card checkbox wrapper alignment (`inline-flex items-center justify-center rounded-md bg-card/90 p-1 shadow-xs`).
  - `CouponFormView`: Added `toDateTimeLocal()` normalization for `startDate` and `endDate` so ISO timestamps and datetime strings render properly in `<Input type="datetime-local" />`.
- **Playground & Dependencies**:
  - Synced playground header version dynamically from `packages/admin-ui/package.json`.
  - Connected the playground's input labels and drawer title to their controls.
  - Fixed double-nested cards in `CardsShowcase` (`analytics`) and `Perfect Scrollbar`, merged `Progress` & `Spinners`, flattened `Authentication` routes, and removed redundant showcase pages (`Tour`, `Timeline Basic/Fullscreen`, `SweetAlert2`, `BlockUI`, `Media Player`, `Tabs & Pills`, `List Groups`, `Dropdowns`, `Navbar`, and `Rating` on `ComponentShowcase`).
  - Updated workspace dependencies within semver (`@lucide/vue` `1.96.0`, `tailwind-variants` `4.2.0`, `vue` `3.5.48`, `vue-router` `5.7.6`, `vite` `8.4.5`, `vue-tsc` `3.4.4`, `storybook` `11.1.0`, `eslint` `10.17.0`, `prettier` `3.10.3`).

## 0.1.7 (2026-12-21)

- **Charts (`@flipozo/admin-ui/charts` & Unovis 1.9.0)**:
  - Upgraded `@unovis/ts` and `@unovis/vue` to `^1.9.0` with native built-in gradient fills.
  - Added `TimelineChart` (`TimelineDatum`), `NestedDonutChart` (`NestedDonutDatum`), `RadialBarChart` (`RadialBarDatum`), `TreemapChart` (`TreemapDatum`), and `SankeyChart` (`SankeyData`, `SankeyNodeDatum`, `SankeyLinkDatum`).
  - Added optional `gradient` prop support to `LineChart`, `BarChart`, and `DonutChart`.
  - Added the **Built-in Gradient Fills (Unovis 1.9)** showcase section in `apps/playground/src/pages/Charts.vue` (including Horizontal Stacked Bar, Plot-wide `userSpaceOnUse` Stacked Bar, Waterfall, and `VisBulletLegend`).
- **Styling & Variants (`tailwind-variants`)**:
  - Replaced `class-variance-authority`, `clsx`, and `tailwind-merge` with `tailwind-variants` (`^4.1.0`) across `Alert`, `Badge`, `Button`, `Container`, `Grid`, `Stack`, and `src/lib/cn.ts`.
- **Dependencies & CI**:
  - Upgraded `@lucide/vue` to `^1.94.0` and `@vitejs/plugin-vue` to `^6.1.2`.
  - Upgraded GitHub Actions in `.github/workflows/ci.yml` and `.github/workflows/release.yml` to native Node 24 releases (`actions/checkout@v7`, `actions/setup-node@v7`, `actions/setup-go@v7`, `actions/upload-artifact@v7`, `pnpm/action-setup@v6`, `changesets/action@v2`).
- **AppSidebar & Mobile Drawer**:
  - Removed the 16px header-to-nav gap in the mobile drawer `<SheetContent>` (`gap-0`) and tightened mobile nav section spacing (`space-y-3`).
  - Set mobile drawer menu item and section heading horizontal padding to `8px` (`px-2`, passing `compact` / `mobile` to `SidebarSubMenu` and `#nav-link` slot) while preserving `10px` (`px-2.5`) on desktop.
- **Toast (`ToastItem` & `useToast`)**:
  - Updated `<ToastTitle>` in `ToastItem.vue` from `font-semibold` to `font-medium` (`text-sm leading-snug text-title`).
  - Added universal variant-based fallback descriptions in `useToast.ts` so every toast displays a description even when none is passed explicitly.
  - Added explicit descriptions to all `useLayoutBuilder.ts` toast notifications and the playground `UiPatternsShowcase.vue` toast demo buttons.
- **Vite & Vitest Configs**:
  - Replaced `__dirname` with `import.meta.dirname` across `packages/admin-ui/vite.config.ts`, `packages/admin-ui/vitest.config.ts`, and `apps/playground/vite.config.ts`.

## 0.1.6 (2026-12-19)

- **Workflows & Flow Builder (`@flipozo/admin-ui/workflows`)**:
  - Added `FlowBuilderView.vue` and `FlowNodeCard.vue` (built with Reka UI + native Vue 3, zero external graph/layout dependencies) for Instagram DM automation flows (`trigger`, `message`, `condition`, `delay`, `action`).
  - Added smooth cubic Bézier curves with drag-to-connect output port handles (`Yes` / `No` branches on conditions), pan/zoom viewport with **Fit View**, interactive minimap, multi-node box selection (`Shift + drag`) and group drag, snap-to-grid (`18px`), viewport virtualization for 50+ node graphs, and pure-TS hierarchical DAG `autoLayoutFlow()`.
- **Communication (`@flipozo/admin-ui/communication`)**:
  - Added composed `ChatInboxView.vue` with a responsive 3-pane desktop layout (conversation list, pinned-header/composer thread, optional `#contact-panel`), mobile drill-in with Back button, auto-scroll on new messages, `Load older messages`, and `#header-actions` / `#composer-actions` / `#empty` slots.
  - Enhanced `MessageBubble.vue` with `queued` / `sent` / `delivered` / `read` / `failed` delivery ticks, inline `Retry` emit on failed outbound messages, `Automated` badge (`isAutomated`), optional context snippet cards (e.g. Reel comment triggers), inline image previews, and plain-text-only rendering.
  - Enhanced `ConversationList.vue` with `handle`, `channel`, `isAutomated`, status filter tabs (`@filter`), and `@search` emit.
  - Enhanced `MessageComposer.vue` with auto-growing textarea (`Enter` to send / `Shift+Enter` for newline), `disabledReason` banner (e.g. 24-hour Meta/Instagram window), and `AttachmentChip` previews.
- **MediaLibraryView**:
  - Added real `<img>` previews with `object-contain` and subtle checkerboard background in Grid view, List view, and the Asset Detail sheet, falling back to Lucide kind icons for non-images or on load `@error`.
  - Added `upload: [files: File[]]` emit and `uploading?: boolean` prop so consumer apps can wire real server uploads directly from the Upload Files modal.
  - Added a `Download` link/button pointing to `asset.url` and an optional `#asset-actions="{ asset }"` slot in the Asset Detail sheet.
- **Bundled Inter Variable Font**:
  - Bundled `@fontsource-variable/inter` `.woff2` subsets into `dist/files/` and `dist/fonts.css` (`@flipozo/admin-ui/fonts.css`), imported by `theme.css`.

## 0.1.5 (2026-12-16)

- **Modular Package Architecture & Subpath Exports**:
  - Reorganized self-contained domain modules into `src/features/` (`commerce`, `communication`, `installer`, `layout-builder`, `media-library`, `workflows`) while preserving all root `@flipozo/admin-ui` exports.
  - Added multi-entry Vite build and `package.json` subpath exports (`@flipozo/admin-ui/layouts`, `/charts`, `/media-library`, `/installer`, `/commerce`, `/layout-builder`, `/communication`, `/workflows`).
  - Externalized `@unovis/*` in `vite.config.ts`, reducing root `dist/index.js` from `707.43 kB` to `156.88 kB` (`31.89 kB` gzip).
  - Documented the modular architecture and entry points in `packages/admin-ui/README.md`.
- **New Components & Feature Views**:
  - Added layout primitives (`Container`, `Grid`, `Stack`) and `CopyButton`.
  - Added inline `Alert` (`info`, `success`, `warning`, `destructive` variants, `role="status"` / `role="alert"`, dismissible button, `actions` slot).
  - Added `FunnelChart` and `SparklineChart` to `@flipozo/admin-ui/charts`.
  - Added communication components (`ConversationList`, `MessageBubble`, `MessageComposer`, `AttachmentChip`) and workflow components (`ConditionBuilder`, `VariablePicker`, `ZoomControls`).
  - Added reusable `MediaLibraryView` and `ScriptInstallerView` feature views.
- **Component Enhancements & Accessibility**:
  - **AppSidebar & SidebarSubMenu**: Replaced abrupt `v-if` unmounting on collapsible group dropdowns with simultaneous `grid-template-rows` (`0fr` → `1fr`) + `opacity` (`duration-200 ease-out`) transitions and `inert` handling.
  - **Combobox**: Added `multiple?: boolean` support with `string[]` `modelValue`, removable selection chips, and `Backspace` removal.
  - **Input & Textarea**: Added optional `maxlength` + `showCount` character counter support.
  - **FileUpload**: Added `status` (`'uploading' | 'error' | 'done'`), `URL.createObjectURL` image thumbnail previews, and `@retry` / `@cancel` emits.
  - **LineChart & BarChart**: Moved `role="img"` onto the chart container so `sr-only` data `<table>` elements remain directly navigable by screen readers.
  - **DataTable**: Restored clickable sortable `<th>` column buttons with sort direction icons (`ArrowUp`, `ArrowDown`, `ArrowUpDown`).
- **Playground & Tests**:
  - Added `/media` (`MediaLibrary.vue`), `/installer/script` (`ScriptInstaller.vue`), `/communication` (`CommunicationShowcase.vue`), and `/workflows` (`WorkflowsShowcase.vue`) pages, reorganized `apps/playground/src/config/admin.ts` (`Extended UI` nested under `User interface`, removed `Footer` pattern from `UiPatternsShowcase.vue`), and fixed `vue-tsc` errors in `Orders.vue`, `Products.vue`, and `Users.vue`.
  - Added unit tests in `packages/admin-ui/tests/new-components.test.ts` and `components.test.ts` (48/48 tests passing).

## 0.1.4 (2026-12-14)

- **Dropdown & ActionMenu**:
  - Reorganized `components/ui/dropdown-menu/` into `components/ui/dropdown/` with `menu-dropdown/` (Reka UI primitives) and `action-dropdown/` (`ActionMenu.vue`).
  - Added `ActionMenu` with `outline` (supports `openOnHover`), `solid`, and borderless `dots` variants, `#trigger` slot, `contentClass`, and `sideOffset: 8`.
  - Updated `DropdownMenuContent` (`min-w-[150px]`, `p-2`, `sideOffset: 8`, `border-white`, `shadow-[0_0_20px_#1c273214]`) and `DropdownMenuItem` (`rounded-lg px-3 py-2`, `data-[highlighted]:bg-muted`, `destructive` `#f04438` / `#fdf5f3` hover).
  - Migrated `OrderDetailsView.vue`, `LayoutListView.vue`, `UserMenu.vue`, and playground pages (`UiPatternsShowcase.vue`, `DataTableShowcase.vue`, `PagesList.vue`, `Coupons.vue`, `Products.vue`) to `<ActionMenu>`, and removed hardcoded overrides from `AppHeader.vue`.
- **DataTableToolbar**:
  - Updated primary status filter tabs to a segmented control (`rounded-lg bg-muted p-1` track with sliding `bg-card` pill, `h-6`, `text-xs`, soft shadow).
  - Added smooth `grid-rows-[0fr]` → `grid-rows-[1fr]` expand/collapse animation to the Advanced Filter panel.
  - Added `searchHint` prop (defaulting to `'Search by id, title, amount, code.'`) below the search input.
- **TextEditor**:
  - Added **Insert image** (`ImagePlus`), **Text color** (`Palette` popover with selection preservation), and **Toggle HTML source** (`Code2`) toolbar buttons to `TextEditor.vue`.
- **Select & Toast**:
  - Added `group-data-[state=open]:rotate-180` and `group-aria-expanded:rotate-180` chevron rotation to `SelectTrigger.vue`.
  - Updated `ToastDescription` in `ToastItem.vue` to `text-xs` (12px) and updated `Coupons.vue` copy toast to 2 lines.
- **ConfirmDialog & Popover**:
  - Updated `ConfirmDialog.vue` layout with a clean header, warning icon badge (`bg-warning/15 text-warning`) next to the description, and a bordered footer with `primary` confirm button; wired into `Products.vue` delete and `UiPatternsShowcase.vue` `/ui/modals`.
  - Added `shadow-[0_16px_32px_-4px_#1b253333]` to `PopoverContent.vue`.
- **Orders**:
  - Updated `Orders.vue` to `pageSize: 10`, `<ActionMenu variant="dots" />` for row actions, and a Customer `Popover` pill (hover background + hover chevron, `14px` name, `1 Order · India`, email, and **View Customer** button).
- **DataTable & EntityCell**:
  - Removed click-to-sort from `DataTable` `<th>` headers so sorting is triggered only from the toolbar Sort button.
  - Added `EntityCell` (`variant: 'user' | 'product'`) with 40×40 `Avatar` / square product thumbnail, `title`, `meta`, and `subtitle`, and showcased it in `AdvancedComponentsShowcase.vue`, `Users.vue`, and `Products.vue`.
- **Rating**:
  - Reduced star gap in `Rating.vue` from `gap-1` (4px) to `gap-0.5` (2px), and updated `AdvancedComponentsShowcase.vue` & `Products.vue` to use `gap-2` and `({{ count }})` format.
- **Tokens & Playground**:
  - Updated `--admin-destructive` to `#f04438` in `tokens.css`.
  - Updated `PostsList.vue` (`Slug` external link, `Status` filter, `<ActionMenu variant="dots" />`), `PostForm.vue` (`Publishing` card with `Status` & `URL Slug` popovers, `Media` card, `Post Taxonomies` card with multi-select `Categories`, and simplified `Title`/`Body` card), and `TaxonomyManager.vue` (`Parent Category` select, `selectable` table, `<ActionMenu variant="dots" />`).

- **Reka UI Audit & Toast Migration**:
  - Migrated `Toaster.vue` and `ToastItem.vue` to Reka UI `ToastProvider`, `ToastViewport`, `ToastRoot`, `ToastTitle`, `ToastDescription`, and `ToastClose` primitives; updated toast icon container to `20px` (`h-5 w-5`) and vertically centered toast layout (`items-center`).
  - Added `inheritAttrs: false` and `v-bind="$attrs"` on inner content elements for Portal-wrapped overlay/menu components (`DialogContent`, `AlertDialogContent`, `SheetContent`, `DrawerContent`, `PopoverContent`, `HoverCardContent`, `TooltipContent`, `ContextMenuContent`, `MenubarContent`).
  - Moved `:id="id"` to the actual input/field elements in `NumberField.vue`, `DatePicker.vue`, and `DateRangePicker.vue` for `<Label for="...">` association, and updated `Rating.vue` to use `data-[disabled]:*` classes.

- **Drawer**:
  - Removed rounded corners from `DrawerPopup` in `DrawerContent.vue`.
  - Fixed page clicks being blocked while closed by adding `pointer-events-none` to the always-mounted `DrawerViewport` and `pointer-events-auto` to `DrawerPopup` in `DrawerContent.vue`.
  - Mapped `direction` (`'bottom' | 'top' | 'left' | 'right'`) to Reka UI 3's `swipeDirection` (`'down' | 'up' | 'left' | 'right'`) and forwarded `modal` on `DrawerRoot`.
- **Rating**:
  - Added reusable `ThumbRating` component (`Was this page helpful?` with `Yes` / `No` thumb buttons, toggleable `v-model`, semantic active states, exported from `@flipozo/admin-ui`).
  - Updated active star color to `#f5b849` (`rgb(245, 184, 73)`).
  - Kept a single standard star size (`h-4 w-4`), removed `p-0.5` from `RatingItem`, centered `RatingItem` / `RatingItemIndicator` alignment, added `cursor-pointer` to `RatingItemIndicator` (with `cursor-not-allowed` / `cursor-default` for disabled/readonly), and added reusable `emptyStyle?: 'outline' | 'filled'` prop (`outline` hollow star default, `filled` solid light-grey star).
  - Renamed **Star Ratings** → **Ratings** and changed its route from `/extended-ui/star-ratings` to `/extended-ui/ratings` in `admin.ts` and `AdvancedComponentsShowcase.vue`, displaying **Outline Empty State**, **Filled Empty State** (independent state, compact `4/5` inline count), and **Rate with thumb buttons.** cards.

- **SidebarSubMenu**:
  - Restored the `20px × 2px` rounded active pill indicator (`h-5 w-[2px] rounded-full bg-sidebar-primary`) centered on the `1px` submenu border line at `-left-[13.5px]`.
- **SettingsLayout**:
  - Added optional `children?: SettingsNavItem[]` support to `SettingsLayout` for expandable dropdown groups in both desktop and mobile sidebars (matching `AppSidebar` with `ChevronRight` rotating `90°` when expanded, no chevron on regular active items, and the same `h-5 w-[2px]` rounded active pill centered at `-left-[13.5px]`).
  - Simplified `apps/playground/src/pages/Settings.vue` to 1 normal item (**Profile**) and 1 working dropdown (**Security & Access** → **Active Sessions**, **API Keys**).
- **Playground**:
  - Rebuilt the **Offcanvas** showcase (`/ui/offcanvas`) in `UiPatternsShowcase.vue` using the reusable `@flipozo/admin-ui` `Drawer` component with `right`, `left`, `top`, and `bottom` direction demos.
  - Merged the **Extended UI** sidebar dropdown items into **User interface** in `apps/playground/src/config/admin.ts` (all `/extended-ui/*` routes preserved; removed unused `LayoutGrid` import).
  - Removed the button variants showcase row and **Badges & Avatar** card (and unused imports) from `ComponentShowcase.vue`.
  - Added a **Dropdown & More Actions** card to the **Buttons** section in `UiPatternsShowcase.vue` matching the `Products.vue` `More actions` dropdown (hover-open, rotating chevron, `rounded-lg` menu with `p-1.5` and `data-[highlighted]:bg-[#f5f6f7]` items).
  - Added **Pages** dropdown (`All Pages`, `Add Page`) and **Posts** dropdown (`All Posts`, `Add Post`, `Categories`, `Tags`) under the `Content` section in `apps/playground/src/config/admin.ts`, along with routes and pages (`PagesList.vue`, `PageForm.vue`, `PostsList.vue`, `PostForm.vue`, `TaxonomyManager.vue`).
- **Commerce Views**:
  - Extracted reusable, data-driven `CreateOrderView`, `OrderDetailsView`, and `CouponFormView` (plus shared TypeScript types) into `packages/admin-ui/src/components/commerce/` and exported them from `@flipozo/admin-ui`.
  - Refactored playground `CreateOrder.vue`, `OrderDetails.vue`, and `CouponForm.vue` to wrap the shared package views with mock data and router handlers.
- **Layout Builder**:
  - Moved the Header & Footer builder (`LayoutBuilderView`, `HEADER_BUILDER_CONFIG`, `HEADER_CATALOG`, `FOOTER_BUILDER_CONFIG`, `FOOTER_CATALOG`, `useLayoutBuilder`, and types) from `apps/playground/src/features/layout-builder/` into `packages/admin-ui/src/components/layout-builder/` and exported it from `@flipozo/admin-ui`.
- **AppHeader**:
  - When `config.logoUrl` is provided, `config.appName` is no longer rendered as text next to the logo image (it is used as the `<img>` `alt` attribute only).

## 0.1.3 (2026-12-14)

- Disabled link buttons ignore keyboard and pointer activation. Loading buttons retain their accessible names.
- `FileUpload` emits only the first valid file in single-file mode and blocks removal while disabled. The drop area now uses a native file input and label.
- Dialog triggers and `defaultOpen` work without a controlled open state. `ConfirmDialog` stays open while the parent sets `loading` during confirmation.
- Navigation filters hidden descendants, identifies the current page by its exact path, labels collapsed links, and closes the mobile sidebar on route changes.
- `DataTable` cancels the pending search timer when a sort or another query takes effect, shows custom page sizes, and keeps at least one data column visible. Search receives focus when opened, and the toolbar hides the advanced filter switch when there are no additional filters.
- Form fields reference only visible descriptions, and color labels target the input. Rating controls have accessible names. Range and activity filters support keyboard selection and custom activity periods.
- Warning badges and destructive buttons use higher-contrast semantic colors. Focus indicators use the shared ring token.
- `TextEditor` preserves left, center, and right alignment during sanitization. Chart escaping, date and date range conversion, navigation handling, and editor toolbar styles now share internal helpers.
- `TimeField` preserves milliseconds. Date formatting rejects invalid calendar dates, currency formatting respects currency precision, and file sizes below one byte display as `0 B`.
- Updated playground headings and the Orders details page test. Added regression tests and automated accessibility scans across 19 routes.
- Formatted the workspace, configured the GitHub changelog plugin, and updated the Laravel Go example and lockfile to use `@flipozo/admin-ui` at `^0.1.2`.

- **Dependencies**:
  - Removed unused `@tanstack/vue-table` dependency from `@flipozo/admin-ui`
  - Removed `@internationalized/date` by switching `TimeField` to `reka-ui/date` (`setFields`, `toPlainDateTime`, `today`, `getLocalTimeZone`)
- **DataTable**:
  - Added hover tooltips (`Search`, `Toggle columns`, `Sort`) to the toolbar icon buttons in `DataTableToolbar`
  - Changed the pagination page-size `SelectTrigger` to `w-auto min-w-[108px] gap-2 whitespace-nowrap` so options display without `...`, set pagination dropdown item padding to `px-2`, and removed `80` and `120` from default `pageSizeOptions` (`[10, 20, 50, 100, 150]`)
- **Tooltip**:
  - Added Reka UI `TooltipArrow` caret to `TooltipContent` (enabled by default, configurable via `:arrow="false"`, with `-translate-y-[1px]` seam alignment) and removed `overflow-hidden` so the arrow renders cleanly
  - Changed default `delayDuration` to `0` in `TooltipProvider` and `DataTableToolbar`
- **Navigation (`AppSidebar`)**:
  - Fixed `syncOpenGroupsWithRoute` to replace `openGroups` with the active route's ancestor group IDs instead of accumulating previously opened groups
- **Toast**:
  - Repositioned `Toaster` from bottom-right to top-right (`top-4 right-4`) and reduced max width from `384px` (`max-w-sm`) to `330px` (`max-w-[330px]`)
  - Restyled `ToastItem` across all variants (`default`, `success`, `error`, `warning`, `info`) with solid circular icon badges, bold `text-title` heading, muted description, white card surface, no border, and diffused shadow (`shadow-[0_0_20px_#1c273214]`)
- **AppHeader**:
  - Added optional `version?: string` field to `AdminUiConfig` and rendered a compact version pill next to the brand logo in `AppHeader` (set to `'v0.1.2'` in the playground config)
- **StatsCard**:
  - Reduced default card padding from `p-5` (`20px`) to `p-4` (`16px`)
- **StatsOverview**:
  - Added reusable `StatsOverview` component (`@flipozo/admin-ui`) with a segmented range selector (`Today`, `Last 7 days`, `Last 30 days`, `This month`, `All Time`), 4-column KPI cards with icon & comparison caption, and optional `See Full Report` link; wired into `DataTableShowcase.vue` behind **More actions → Show Stats**
- **Bug Fixes**:
  - `DataTable`: Pruned hidden rows from selection in client mode, cleared selection on server-mode query/page/filter/sort changes so `selectedIds` always matches `selectedRows`, cleared selection when `selectable` is toggled off, and added a `300ms` debounce on server-mode search (with cleanup on unmount/reset)
  - `useToast`: Now throws a clear error when called outside `<AdminUiProvider>` instead of silently creating an orphaned toast state
  - `formatDate`: Parses date-only `YYYY-MM-DD` strings as local calendar dates so users in negative UTC offsets never see the previous day
- **Packaging**:
  - Added `packages/admin-ui/README.md` and `packages/admin-ui/LICENSE` (MIT) and included both in `files`
  - Disabled library sourcemap emission (`sourcemap: false` in `vite.config.ts`) to drop the 1.4 MB `dist/index.js.map` from published tarballs, and removed stale `@tanstack/vue-table` / `@internationalized/date` externals
- **Testing**:
  - Added `packages/admin-ui/tests/wrappers.test.ts` covering `Badge`, `Input`, `Switch`, `Checkbox`, `Progress`, `Tabs`, `Accordion`, `Pagination`, and `TextEditor` sanitization
- **Performance (Playground)**:
  - Added `manualChunks` splitting in `apps/playground/vite.config.ts` (`vendor-vue`, `vendor-reka`, `vendor-lucide`, `flipozo-admin-ui`) to reduce the main entry bundle size
- **Security (`TextEditor`)**:
  - Added `src/lib/sanitize.ts` (`sanitizeHtml` & `sanitizeUrl`) with an explicit tag/attribute allowlist and URL scheme validation; wired into `TextEditor.vue` on input, prop sync, and link insertion (and documented `document.execCommand` deprecation)
- **CI & Release**:
  - Gated `.github/workflows/release.yml` on `lint`, `format:check`, `build`, `typecheck`, `test`, `build:storybook`, tarball smoke pack, and Playwright E2E checks before publishing
- **Docs**:
  - Aligned `docs/installation.md` and `SKILL.md` with public npm registry (`https://registry.npmjs.org`) and `@flipozo/admin-ui@0.1.2`
  - Corrected `docs/architecture.md` to reflect that `AdminUiProvider` manages per-instance `sidebar` and `toast` state only (no theme switching)
- **Lint & State Ownership**:
  - Removed unused `computed` import in `apps/playground/src/App.vue`
  - Replaced direct prop mutations in `ElementSettingsModal.vue` and `RowSettingsModal.vue` with emitted `updateSetting` / `updateRow` events handled by `useLayoutBuilder`
- **Branding**:
  - Added `FlipozoLogo.vue` as the default logo in `AppHeader` and `AuthLayout` when `logoUrl` is not provided; custom `logoUrl` or `#logo` slot overrides it cleanly
- **Tokens & Theme**:
  - Updated `--admin-destructive` (`#9b2406`), `--admin-success` (`#116a53`), `--admin-warning` (`#854b04`), and `--admin-info` (`#2f3448`) in `tokens.css`
  - Added `--admin-*-subtle` background tokens (`#f8d6ce`, `#d1eae4`, `#fde8cd`, `#eaecf0`) and mapped them in `theme.css` (`--color-*-subtle`)
- **Badge**:
  - Added `radius` prop (`md` / `6px` `rounded-md` default, `full` for pill) to `Badge` with single default size (`text-xs/tight`, `font-medium`, `px-2 py-1`)
  - Fixed `tailwind-merge` stripping `leading-none` by using `text-xs/tight` (`leading-tight` / `1.25`) directly in the base class
  - Switched `success`, `warning`, `destructive`, and `info` variants to semantic `bg-*-subtle text-*` tokens; removed `secondary` variant (mapped `StatusBadge` neutral states to `info`)
- **Playground**:
  - Simplified **Datatables** sidebar dropdown (`Basic`, `Advanced`, `Extensions`) into a single **DataTable** link (`/datatables`) in `DataTableShowcase.vue` with bulk selection hidden by default and toggled via **More actions → Show Bulk Actions**
  - Renamed playground page files for clarity: `Components.vue` → `ComponentShowcase.vue`, `UiShowcase.vue` → `UiPatternsShowcase.vue`, `ExtendedUiShowcase.vue` → `AdvancedComponentsShowcase.vue`, `DatatablesShowcase.vue` → `DataTableShowcase.vue`, `ThemeLab.vue` → `ThemeCustomizer.vue`, `OrderCreate.vue` → `CreateOrder.vue`, and `OrderView.vue` → `OrderDetails.vue`
  - Added showcase pages and routes for all sidebar links (**Cards**, **User interface**, **Extended UI**, **Form Layouts**, **Datatables**, **Billing**, and **Authentication** Classic/Branded flows) so no sidebar item resolves to 404
  - Added **Button Variants with Icon** set (including icon-only buttons) and **Badge** cards (`Default (radius="md")`, `radius="full"`) and used a 2-column grid (`grid gap-4 md:grid-cols-2`) across multi-card **Alerts**, **Badges**, and **Buttons** sections in `UiShowcase.vue`
  - Renamed `apps/playground/src/features/theme-builder/` → `layout-builder/` and renamed its components (`LayoutBuilderView`, `LayoutListView`, `LayoutCanvas`, `AddElementDialog`, `ElementSettingsDialog`, `RowSettingsDialog`, `ImportLayoutDialog`)
  - Converted **Orders** into a sidebar dropdown and added **Create Order** (`/orders/create`, `OrderCreate.vue`) and **Order View** (`/orders/:id`, `OrderView.vue`) pages wired from `Orders.vue`
  - Added **Coupons** sidebar dropdown with **Coupons** list (`/coupons`, `Coupons.vue`) and reusable **Add / Edit Coupon** form (`/coupons/create`, `/coupons/:id/edit`, `CouponForm.vue`)
  - Removed standalone **Settings** entry from the `System` sidebar section (kept `Settings Layout` inside the **Layouts** dropdown)

## 0.1.2 (2026-12-13)

- **Navigation (`AppSidebar`)**:
  - Added recursive `SidebarSubMenu` component to support multi-level nested dropdowns in both desktop and mobile sidebars, with recursive active-route group expansion
  - Added accordion-style dropdown toggling (`findAncestorPath`) so opening a dropdown closes previously opened sibling/unrelated dropdowns while keeping ancestor groups open
  - Bound `target` and `rel` attributes for `external` links on desktop child items
- **Playground**:
  - Added sidebar dropdown groups in `apps/playground/src/config/admin.ts`: **Layouts**, **Cards**, **User interface**, **Extended UI** (with nested **Timeline** sub-dropdown), **Form Layouts**, **Datatables**, **Billing**, and **Authentication** (with nested **Classic** and **Branded** sub-dropdowns and **Reset Password** sub-menus)
  - Removed duplicated `Cards`, `User interface`, `Extended UI`, `Form Layouts`, and `Datatables` entries and replaced external links with `#`

## 0.1.1 (2026-12-13)

- **Packaging & Skills**: Bundled `SKILL.md` in `@flipozo/admin-ui` (`files` and `./SKILL.md` export) synced during build
- **Bug Fixes**:
  - Defined `--admin-ring` in `tokens.css` so global `:focus-visible` outlines resolve properly
  - Fixed `ColorField` and `ColorSwatchPicker` hex emission using `colorToHex`, `Tree` `v-model` forwarding, `TimeField` `v-model` support, `Drawer` direction-aware positioning (`top`/`bottom`/`left`/`right`), and `try/catch` date parsing in `RangeCalendar` and `DateRangePicker`
  - Fixed `Button` width-locking during `:loading`, removed `[text-box:trim-both_cap_alphabetic]` from `Badge`, guarded `Progress` division by zero, and fixed `RadioGroup`, `Slider`, `Accordion`, `ContextMenu`, `Tooltip`, `Combobox`, `Autocomplete`, `TagsInput`, and `TextEditor` disabled/controlled states
  - Fixed `AppSidebar` mobile drawer nested children & external links, `AppHeader` timer cleanup & notification links, `DataTable` client page clamping & empty filter cleanup, `FileUpload` input reset, `RecentActivities` filtered count, and chart tooltip HTML escaping
- **DataTable**:
  - Removed inline header sort icons; converted **Sort By** to a popover with `RadioGroup` column selection and an `Ascending` / `Descending` segmented toggle
  - Converted **Columns** toggle to a popover with `Checkbox` items
  - Kept table headers visible inside `<table>` when filters or search return zero rows
- **Consistency & Accessibility**: Standardized form and popover primitives on `rounded-lg` (`8px`), added `CommandPalette` combobox ARIA attributes and scroll-into-view, and added `focus-visible` rings on `AccordionTrigger` and `Pagination`

## 0.1.0 (2026-12-13)

- Initial release of `@flipozo/admin-ui`
- Tailwind CSS v4 semantic design tokens (`#f3f5fa` background, `#d6dae1` borders, `Inter` typography, `8px` radius) and Unovis `--vis-*` / `--vis-dark-*` chart variables
- Reka UI accessible primitives, `AdminLayout`, `SettingsLayout`, `AuthLayout`, `DataTable` (client + server modes), forms, `GettingStarted`, `RecentActivities`, `StatsCard`, and toast system
- Unovis (`@unovis/ts` + `@unovis/vue`) chart components (`LineChart`, `BarChart`, `DonutChart`) with direct module imports
- Standalone playground (including `/charts`), Storybook catalog, and native Laravel Go reference consumer
