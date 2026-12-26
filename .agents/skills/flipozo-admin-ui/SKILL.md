---
name: flipozo-admin-ui
description: >-
  Build and maintain Vue 3 + Tailwind CSS v4 admin UIs using @flipozo/admin-ui.
  Use when adding or updating components, layouts (AdminLayout, SettingsLayout,
  AuthLayout), DataTable, forms, tokens, or integrating @flipozo/admin-ui into
  playground or Laravel Go + Inertia consumer pages.
---

# @flipozo/admin-ui Guide

Backend-independent Vue 3 + Reka UI (`3.0.0-alpha.2`) + Tailwind CSS v4 admin design system.

## Package Exports & Consumer Setup

- Main entry: `@flipozo/admin-ui` (`dist/index.js`, `dist/index.d.ts`)
- Stylesheets: `@flipozo/admin-ui/theme.css`, `@flipozo/admin-ui/tokens.css`, `@flipozo/admin-ui/base.css`
- Peer dependency: `vue@^3.5.0`

In a consumer CSS entry (e.g. `src/styles/app.css` or `resources/css/app.css`):

```css
@import 'tailwindcss';
@import '@flipozo/admin-ui/theme.css';
@source "../../node_modules/@flipozo/admin-ui/dist";
```

`@flipozo/admin-ui` is published publicly to npm (`https://registry.npmjs.org`). Install with `pnpm add @flipozo/admin-ui`.

## Design System Rules

- **Light-only**: No dark mode (`color-scheme: light`). Do not add `.dark` variants or `useTheme`.
- **Typography**: `Inter` only (`--admin-font-sans`), `0.02em` letter spacing (`--admin-tracking-normal`). No monospace font overrides.
- **Text color hierarchy**:
  - `text-title` (`--admin-title: #000000`) — page, card, dialog, sheet, and layout headings
  - `text-foreground` (`--admin-foreground: #2f3448`) — body text, active/hover nav items
  - `text-muted-foreground` (`--admin-muted-foreground: #565865`) — muted/grey text, inactive nav items, table footer metadata
- **Surface, brand, and border tokens** (`packages/admin-ui/src/styles/tokens.css`):
  - `--admin-background: #f3f5fa`, `--admin-surface: #ffffff`, `--admin-muted: #f0f0f1`
  - `--admin-border: #d6dae1` (global border/input/sidebar-border)
  - `--admin-primary: #253241`, `--admin-primary-hover: #1c2732`
  - Keep the destructive button's original red background (`--admin-destructive: #f04438`) and white label. Report automated contrast findings separately and preserve these colors unless explicitly asked to change them.
  - `--admin-radius: 0.5rem` (`8px` — use `rounded-lg`, avoid `rounded-xl`)
- **Icons**: `@lucide/vue` only. Never add inline `<svg>` icons or other icon libraries.
- **Badges**: `Badge.vue` uses `text-xs/tight` (`12px`, `leading-tight` / `1.25`), `px-2 py-1`, `font-medium`, and `radius` (`md` / `6px` default, `full` for pill).

## Layouts & Navigation

- Wrap the app shell in `<AdminUiProvider :config="adminConfig">`.
  - `AdminUiConfig`: `{ appName, logoUrl?, homeHref?, storageKey, navigation, headerNavigation?, locale? }`.
- `<AdminLayout>`:
  - Renders `AppHeader` + `AppSidebar` + scrollable `<main>` (`[scrollbar-gutter:stable]`).
  - Pass `:no-padding="true"` when hosting `<SettingsLayout>` so the two-pane layout fills the viewport edge-to-edge.
  - Omit `:breadcrumbs` on pages unless explicitly requested.
  - Router/Inertia integration: override `#nav-link` and `#header-link` slots with `<RouterLink>` or Inertia `<Link>`.
  - Sidebar active/hover classes: `text-foreground` (`#2f3448`) on `bg-sidebar-accent` (`#f0f0f1`); inactive: `text-muted-foreground` (`#565865`). Toggle button uses `cursor-ew-resize` with no tooltip.
- `<PageHeader :title="...">`:
  - Uses `text-xl font-semibold text-title` (`20px`), no subtitle `description` by default.
  - Page-level `<Button>` actions use default `md` size (`36px` min-height). Avoid adding icons to `<Button>` unless specifically asked by the user.
  - **Save / Update buttons**: Always use `shortcut="⌘S"` with `:loading="saving"` (e.g., `<Button shortcut="⌘S" :loading="saving">Save</Button>`).
  - Header/page `More actions` dropdowns open on hover (`@mouseenter`/`@mouseleave` with `120ms` close delay), `:modal="false"`, and `@close-auto-focus` prevented when opened by hover.

## DataTable & Forms

- `<DataTable>`:
  - Import the table, toolbar, pagination and table types from `@flipozo/admin-ui/data-table` or the root package. Scope optional `storage-key` values to the app, user and table.
  - Unified `rounded-lg border border-border bg-card` container.
  - `filters[0]` renders as `All` + view pill tabs on the left of `DataTableToolbar`; extra filters sit behind the `Advanced Filter` switch.
  - Clicking the Search icon button expands the full-width search bar row with a `Cancel` button.
  - Pagination footer uses `Page X of Y`, Reka UI `<Select>` (`pageSizeOptions` default `[10, 20, 50, 100, 150]`), `Total Z`, and `<Pagination>`.
  - Use `mode="server"` with `@query-change` for backend-paginated/filtered tables.
- Forms:
  - Wrap inputs in `<FormField label="..." :required="..." :error="...">`.
  - Sign-in forms (`Login.vue`): include `name`, `autocomplete="username"` + `spellcheck="false"` on email, and `autocomplete="current-password"` on password.

## Installer (`@flipozo/admin-ui/installer`)

Compose multi-step setup wizards using zero-mock, backend-agnostic primitives:

- `InstallerShell`: `PageHeader`, Setup Wizard `Progress` + stepper grid, main `Card` with default + `#footer` slots, and `#summary` sidebar slot. Supports `v-model:current-step` (1-indexed), controlled `progress` (0–100), `busy`, and `allowStepJump` (previous/completed steps only).
- `InstallerRequirementsList`: Renders `InstallerRequirement[]` (`passed` | `warning` | `failed`) with icons, badges, and `@recheck` emit.
- `InstallerTaskList`: Renders `InstallerTask[]` (`pending` | `running` | `completed` | `failed`) with optional `duration`, `progress` bar, and inline `error` messages.
- `InstallerSummaryCard`: `Card` wrapper with `title` (default `'Summary'`), `description`, and default slot.

```vue
<InstallerShell v-model:current-step="step" :steps="steps" :progress="progress" :busy="running">
  <InstallerRequirementsList v-if="step === 1" :items="reqs" :loading="checking" @recheck="runCheck" />
  <InstallerTaskList v-else-if="step === 4" :tasks="tasks" :progress="taskProgress" :error="error" />
  <template #footer>
    <Button @click="next">Continue</Button>
  </template>
  <template #summary>
    <InstallerSummaryCard title="Deployment Summary">
      <!-- Consumer-owned summary rows -->
    </InstallerSummaryCard>
  </template>
</InstallerShell>
```

## Media Library (`@flipozo/admin-ui/media-library`)

Use `MediaLibraryView` as a high-level wrapper, or compose the modular primitives directly (`MediaQuotaBar`, `MediaToolbar`, `MediaGrid`, `MediaList`, `MediaInspectorSheet`, `MediaUploadDialog`).

- `showQuota` defaults to `false` (no hardcoded `100 MB` bar). Pass `:show-quota="true"`, optional server-provided `:used-bytes`, and optional `:quota-bytes` (when omitted/null, only `"X used"` renders with no limit bar).
- Pass `:loading="true"` for server fetch states. Supply folders from the app. The wrapper calls `handleUpload(files, folder)` and the standalone dialog emits `{ files, folder }`. Set `uploadError` before clearing `uploading` to retain files for retry. Wire `@delete-assets` to your backend.

```vue
<MediaLibraryView
  v-model="assets"
  v-model:folders="folders"
  :show-quota="true"
  :used-bytes="serverUsedBytes"
  :quota-bytes="serverQuotaBytes"
  :uploading="uploading"
  :upload-error="uploadError"
  @upload="handleUpload"
  @delete-assets="handleDelete"
/>
```

## Verification

After editing `packages/admin-ui`, always build it before running workspace `typecheck` or `apps/playground` build:

```bash
pnpm build
pnpm typecheck
pnpm test
```
