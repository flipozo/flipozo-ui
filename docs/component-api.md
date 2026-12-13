# Component API Reference

All components, composables, and TypeScript types are exported from the package root `@flipozo/admin-ui`.

## Shell & Provider

- `AdminUiProvider`: Props `config: AdminUiConfig`. Provides per-instance `theme`, `sidebar`, and `toast` state.
- `AdminLayout`: Props `currentPath`, `breadcrumbs`, `user`, `notifications`, `commandActions`. Slots: `#nav-link`, `#breadcrumb-link`, `#header-actions`, `#sidebar-footer`, `#default`. Emits: `navigate`, `logout`, `profile`, `markAllNotificationsRead`.
- `AuthLayout`: Props `appName`, `logoUrl`, `title`, `description`.
- `SettingsLayout`: Props `items`, `modelValue`.

## Data & Forms

- `DataTable`: Generic `TData`. Supports `mode="client" | "server"`, `columns`, `rows`, `getRowId`, `total`, `page`, `pageSize`, `loading`, `error`, `selectable`, `bulkActions`, `filters`.
- `FormField`: Props `label`, `forId`, `required`, `help`, `error`. Scoped slot provides `{ id, invalid, describedBy }`.
- `ConfirmDialog`: Props `open`, `title`, `description`, `confirmLabel`, `cancelLabel`, `variant`, `loading`.
- `FileUpload`: Props `modelValue`, `accept`, `multiple`, `maxSizeBytes`, `disabled`. Emits `files`, `error`.

## Primitives & Charts

- `Button`, `Input`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `DatePicker`, `Dialog`, `AlertDialog`, `Sheet`, `DropdownMenu`, `Popover`, `Tooltip`, `Tabs`, `Accordion`, `Badge`, `Avatar`, `Card`, `Skeleton`, `Toaster`, `Pagination`
- `LineChart`, `BarChart`, `DonutChart`
