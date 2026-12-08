# Architecture Decisions

- **Backend independence**: `@flipozo/admin-ui` has zero imports from Vue Router, Inertia.js, or Laravel Go. Navigation uses standard `<a>` tags by default and scoped slots (`#nav-link`, `#breadcrumb-link`) for SPA adapters.
- **Per-instance state**: `AdminUiProvider` creates isolated `theme`, `sidebar`, and `toast` state per provider instance using Vue `provide`/`inject`, avoiding global singletons and SSR cross-request leakage.
- **Consumer-compiled Tailwind CSS v4**: The package ships semantic CSS custom properties (`theme.css`, `tokens.css`, `base.css`) and preserves complete Tailwind utility class names in `dist/index.js`. Consumers scan `@flipozo/admin-ui/dist` via `@source`.
- **Consumer-owned Inertia boundary**: Consumer applications wire `@inertiajs/vue3` (`Link`, `router`, `usePage`) directly into `AdminLayout` slots (`#nav-link`) and events (`@navigate`, `@logout`) without coupling `@flipozo/admin-ui` to Inertia.
