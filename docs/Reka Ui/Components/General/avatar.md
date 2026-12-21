---
url: /docs/components/avatar.md
description: An image element with a fallback for representing the user.
---

# Avatar

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { AvatarImage, AvatarRoot } from 'reka-ui'
</script>

<template>
  <AvatarRoot>
    <AvatarImage />
    <AvatarFallback />
  </AvatarRoot>
</template>
```

## API Reference

### Root

Contains all the parts of an avatar

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |

### Image

The image to render. By default it will only render when it has loaded. You can use the `@loadingStatusChange` handler if you need more control.

**Props**

| Name             | Description                                                                                                                                       | Type                                                                                                                                                                                     | Required | Default |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------- |
| `as`             | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                                                                                                                                                                     | No       | `"img"` |
| `asChild`        | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                                                                                                                                                                | No       | -       |
| `crossOrigin`    |                                                                                                                                                   | `"" \| "anonymous" \| "use-credentials"`                                                                                                                                                 | No       | -       |
| `referrerPolicy` |                                                                                                                                                   | `"" \| "no-referrer" \| "no-referrer-when-downgrade" \| "origin" \| "origin-when-cross-origin" \| "same-origin" \| "strict-origin" \| "strict-origin-when-cross-origin" \| "unsafe-url"` | No       | -       |
| `src`            |                                                                                                                                                   | `string`                                                                                                                                                                                 | Yes      | -       |

**Events**

| Name                  | Description                                                                                                                                                               | Type                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `loadingStatusChange` | A callback providing information about the loading status of the image. This is useful in case you want to control more precisely what to render as the image is loading. | `[value: ImageLoadingStatus]` |

### Fallback

An element that renders when the image hasn't loaded. This means whilst it's loading, or if there was an error. If you notice a flash during loading, you can provide a `delayMs` prop to delay its rendering so it only renders for those with slower connections. For more control, use the `@loadingStatusChange` emit on `AvatarImage`.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |
| `delayMs` | Useful for delaying rendering so it only appears for those with slower connections.                                                               | `number`             | No       | -        |

## Examples

### Clickable Avatar with tooltip

You can compose the Avatar with a [Tooltip](/docs/components/tooltip) to display extra information.

```vue line=6-7,9,11-15
<script setup>
import { AvatarImage, AvatarRoot, TooltipArrow, TooltipRoot, TooltipTrigger } from 'reka-ui'
</script>

<template>
  <TooltipRoot>
    <TooltipTrigger>
      <AvatarRoot>…</AvatarRoot>
    </TooltipTrigger>

    <TooltipContent side="top">
      Tooltip content
      <TooltipArrow />
    </TooltipContent>
  </TooltipRoot>
</template>
```

## Accessibility

`AvatarImage` renders an `img` element by default. Pass an `alt` attribute describing the person or entity, or an empty `alt` when the avatar is decorative. While the image is loading, or when it fails to load, the image is hidden and `AvatarFallback` is rendered instead, so give the fallback meaningful content such as initials. If the avatar is decorative, hide the fallback from assistive technology as well, for example with `aria-hidden="true"`.

### Keyboard Interactions

Avatar is a static element. It is not focusable and has no keyboard interaction. To make it interactive, compose it with an interactive element such as a button or a [Tooltip](/docs/components/tooltip) trigger.
