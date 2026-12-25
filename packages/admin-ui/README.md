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

## Exports & Subpath Entry Points

- `@flipozo/admin-ui` — full barrel (UI primitives, layouts, features, composables, formatters, and types)
- `@flipozo/admin-ui/layouts` — `AdminLayout`, `AuthLayout`, `SettingsLayout`
- `@flipozo/admin-ui/charts` — `LineChart`, `BarChart`, `DonutChart`, `FunnelChart`, `SparklineChart`
- `@flipozo/admin-ui/media-library` — `MediaLibraryView` and media types
- `@flipozo/admin-ui/installer` — `ScriptInstallerView` and installer types
- `@flipozo/admin-ui/commerce` — `CreateOrderView`, `OrderDetailsView`, `CouponFormView`, and commerce types
- `@flipozo/admin-ui/layout-builder` — `LayoutBuilderView`, presets, `useLayoutBuilder`, and types
- `@flipozo/admin-ui/communication` — `ChatInboxView`, `ConversationList`, `MessageBubble`, `MessageComposer`, `AttachmentChip`
- `@flipozo/admin-ui/workflows` — `FlowBuilderView`, `FlowNodeCard`, `ConditionBuilder`, `VariablePicker`, `ZoomControls`, `autoLayoutFlow`, `bezierPath`, `snapValue`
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
