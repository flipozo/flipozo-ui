# Changelog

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
