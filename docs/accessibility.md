# Accessibility

- Interactive overlays (`Dialog`, `AlertDialog`, `Sheet`, `DropdownMenu`, `Popover`, `Tooltip`, `Select`, `Combobox`, `DatePicker`) use Reka UI primitives for focus trapping, `Escape` dismissal, return focus, and ARIA roles.
- Icon-only buttons include explicit `aria-label` attributes.
- `FormField` wires `for`, `aria-invalid`, and `aria-describedby` to help and error messages.
- `ToastItem` uses `role="alert"` (`aria-live="assertive"`) for errors and `role="status"` (`aria-live="polite"`) for non-error notifications.
- `prefers-reduced-motion: reduce` is respected in `base.css`.
- Automated axe-core checks are included in Playwright E2E tests and Storybook `@storybook/addon-a11y`. Automated checks do not replace manual keyboard and screen-reader testing.
