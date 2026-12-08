# @flipozo/admin-ui

Backend-independent Vue 3 + TypeScript + Reka UI + Tailwind CSS v4 admin design system built for five Laravel Go applications, with a standalone Vue Router playground, Storybook catalog, and a native Laravel Go reference consumer.

## Workspace Layout

- `packages/admin-ui`: Core UI library (`@flipozo/admin-ui`)
- `apps/playground`: Standalone Vue Router demo with mock APIs
- `apps/storybook`: Component catalog and accessibility stories
- `examples/laravel-go-consumer`: Native Laravel Go + Inertia Vue reference application
- `docs/`: Architecture, installation, theming, API, Laravel Go integration, migration, accessibility, and release docs

## Prerequisites

- Node.js 22+ LTS (`v26.14.0` verified)
- pnpm 10+ (`12.26.0` verified)
- Go 1.27+ (`go1.27.1` verified) and Laravel CLI (`0.4.1` verified) for `examples/laravel-go-consumer`

## Quick Start

```bash
pnpm install
pnpm dev              # Start standalone playground on http://localhost:5173
pnpm storybook        # Start Storybook on http://localhost:6006
pnpm build            # Build libraries and playground
pnpm test             # Run unit & component tests
pnpm typecheck        # Run vue-tsc across all workspace packages
pnpm lint             # Run ESLint
```

See [docs/installation.md](./docs/installation.md) and [docs/laravel-go-integration.md](./docs/laravel-go-integration.md) for consumer integration details.
