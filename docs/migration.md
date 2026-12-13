# Migration Guide for Five Laravel Go Applications

> Note: Existing repositories were not supplied in this workspace; this guide documents the standard migration sequence and tracking matrix.

## Sequence

1. **Inventory**: Record each app's Vue, Reka UI, Tailwind CSS, Vite, Inertia, and custom CSS versions. Flag global CSS resets that collide with Tailwind v4.
2. **Pilot App**: Select one representative app. Create a migration branch and capture baseline screenshots and functional tests.
3. **Install & Configure**: Install `@flipozo/admin-ui`. Import `@flipozo/admin-ui/theme.css` and add `@source` scanning.
4. **Incremental Replacement**: Replace the outer shell (`AdminLayout`) first, then migrate forms (`FormField`, `Input`, `Select`), tables (`DataTable`), and dialogs (`ConfirmDialog`) page by page.
5. **Verify**: Run `go test ./...`, `npm run build`, and E2E tests. Compare light/dark/mobile screenshots.
6. **Rollout & Cleanup**: Repeat for the remaining four apps. Remove legacy duplicated components only after all references are migrated.

## Migration Matrix Template

| App           | `@flipozo/admin-ui` Version | Pages Migrated | Blockers | Rollback Version |
| ------------- | --------------------------- | -------------- | -------- | ---------------- |
| App 1 (Pilot) | `0.1.0`                     | Pending        | None     | `N/A`            |
| App 2         | `0.1.0`                     | Pending        | None     | `N/A`            |
| App 3         | `0.1.0`                     | Pending        | None     | `N/A`            |
| App 4         | `0.1.0`                     | Pending        | None     | `N/A`            |
| App 5         | `0.1.0`                     | Pending        | None     | `N/A`            |
