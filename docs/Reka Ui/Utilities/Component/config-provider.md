---
url: /docs/utilities/config-provider.md
description: Wraps your app to provide global configurations.
---

# Config Provider

## Anatomy

Import the component.

```vue
<script setup lang="ts">
import { ConfigProvider } from 'reka-ui'
</script>

<template>
  <ConfigProvider>
    <slot />
  </ConfigProvider>
</template>
```

## API Reference

### Config Provider

When creating localized apps that require right-to-left (RTL) reading direction, you need to wrap your application with the `ConfigProvider` component to ensure all of the primitives adjust their behavior based on the `dir` prop.

You can also change the global behavior of `bodylock` for components such as `Alert`, `DropdownMenu` and etc to fit your layout to prevent any [content shifts](https://github.com/unovue/reka-ui/issues/385).

**Props**

| Name           | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Type                          | Required | Default |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | -------- | ------- |
| `dir`          | The global reading direction of your application. This will be inherited by all primitives.                                                                                                                                                                                                                                                                                                                                                                                     | `"ltr" \| "rtl"`              | No       | `"ltr"` |
| `locale`       | The global locale of your application. This will be inherited by all primitives.                                                                                                                                                                                                                                                                                                                                                                                                | `string`                      | No       | `"en"`  |
| `nonce`        | The global nonce value of your application. This will be inherited by the related primitives.                                                                                                                                                                                                                                                                                                                                                                                   | `string`                      | No       | -       |
| `scrollBody`   | How the body makes up for the scrollbar while scroll is locked. This will be inherited by the related primitives. true adds the scrollbar width to the body's right padding, and false leaves its padding and margin alone. An object sets padding and margin separately: true adds the scrollbar width to the existing value, a number is in px, and a string is used as written. With only margin: true, the margin makes up for the scrollbar and the padding is left alone. | `boolean \| ScrollBodyOption` | No       | `true`  |
| `teleportTo`   | The global default teleport target for all portalled primitives (e.g. Dialog, Popover, Tooltip). Individual \*Portal components can still override this via their own to prop. Useful when rendering inside a custom element / shadow DOM.                                                                                                                                                                                                                                      | `string \| HTMLElement`       | No       | -       |
| `translations` | The text the primitives give to assistive technology on their own, by key, in place of the built-in English: a string, with a {name} placeholder for each value the message is given, or a function of those values. Keys that are left out keep the text of the nearest ConfigProvider above, then the built-in one. A label passed to a part itself (an aria-label, or a prop such as calendarLabel) still wins.                                                              | `Partial<Translations>`       | No       | -       |
| `useId`        | The global useId injection as a workaround for preventing hydration issue.                                                                                                                                                                                                                                                                                                                                                                                                      | `(() => string)`              | No       | -       |

## Example

Use the config provider.

Set global direction to `rtl`, and scroll body behavior to `false` (will not set any padding/margin).

By default, the scrollbar width is added to the body's own right padding while scroll is locked, and the body's margin is left alone. Both are put back as they were when the lock is released. Pass an object such as `{ padding: 20 }` or `{ margin: true }` to choose what is set: `true` adds the scrollbar width to the existing value, a number is in pixels, and a string is used as written. `{ margin: true }` on its own moves the compensation to the margin and leaves the padding alone; set `padding` as well to change both.

```vue
<script setup lang="ts">
import { ConfigProvider } from 'reka-ui'
</script>

<template>
  <ConfigProvider dir="rtl" :scroll-body="false">
    <slot />
  </ConfigProvider>
</template>
```

## Translations

Some primitives give assistive technology text of their own, such as the `aria-label` of `PaginationNext`. It is English by default. Pass `translations` to replace it, by key. Keys that are left out keep the built-in text.

```vue
<script setup lang="ts">
import { ConfigProvider } from 'reka-ui'
</script>

<template>
  <ConfigProvider
    :translations="{
      paginationPrev: 'Vorherige Seite',
      paginationNext: 'Nächste Seite',
      paginationPage: 'Seite {page}',
    }"
  >
    <slot />
  </ConfigProvider>
</template>
```

See [Translating built-in labels](/docs/guides/i18n#translating-built-in-labels) for every key and its default.

## Hydration issue

`ConfigProvider` can accept a custom `useId` function for frameworks that need to provide their own SSR-stable ID source. Reka UI uses this function before Vue's native `useId`, so every primitive that generates accessibility IDs follows the same app-provided source.

This is useful in Nuxt projects where prerendered HTML and client hydration can use different Vue app ID prefixes. Pass Nuxt's [`useId`](https://nuxt.com/docs/api/composables/use-id) through `ConfigProvider` so Reka-generated IDs stay stable across server and client rendering.

> Inspired by [Headless UI](https://github.com/tailwindlabs/headlessui/pull/2959)

```vue
<!-- in Nuxt's app.vue -->
<script setup lang="ts">
import { ConfigProvider } from 'reka-ui'

const useIdFunction = () => useId()
</script>

<template>
  <ConfigProvider :use-id="useIdFunction"> … </ConfigProvider>
</template>
```
