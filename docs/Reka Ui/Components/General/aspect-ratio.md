---
url: /docs/components/aspect-ratio.md
description: Displays content within a desired ratio.
---

# Aspect Ratio

## Features

## Installation

Install the component from your command line.

## Anatomy

Import the component.

```vue
<script setup>
import { AspectRatio } from 'reka-ui'
</script>

<template>
  <AspectRatio />
</template>
```

## API Reference

### Root

Contains the content you want to constrain to a given ratio.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `ratio`   | The desired ratio. Eg: 16/9                                                                                                                       | `number`             | No       | `1`     |

**Slots**

| Name     | Description                 | Type     |
| -------- | --------------------------- | -------- |
| `aspect` | Current aspect ratio (in %) | `number` |

## Accessibility

Aspect Ratio is a layout-only wrapper. It adds no role or ARIA attributes, is not focusable and has no keyboard interaction. The accessibility of the content placed inside it, such as the `alt` text of an image, remains your responsibility.
