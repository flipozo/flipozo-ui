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
@import "tailwindcss";
@import "@flipozo/admin-ui/theme.css";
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
  navigation: [
    { id: 'dashboard', label: 'Dashboard', href: '/' },
  ],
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

## Exports

- `@flipozo/admin-ui` — components, layouts (`AdminLayout`, `SettingsLayout`, `AuthLayout`), `DataTable`, charts (`LineChart`, `BarChart`, `DonutChart`), composables (`useAdminUi`, `useSidebar`, `useToast`), formatters, and TypeScript types
- `@flipozo/admin-ui/theme.css` — full Tailwind v4 `@theme inline` + tokens + base styles
- `@flipozo/admin-ui/tokens.css` — raw `--admin-*` CSS custom properties
- `@flipozo/admin-ui/base.css` — base element styles
- `@flipozo/admin-ui/SKILL.md` — AI/developer design-system guide

## License

MIT
