---
url: /docs/components/separator.md
description: Visually or semantically separates content.
---

# Separator

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { Separator } from 'reka-ui'
</script>

<template>
  <Separator />
</template>
```

## API Reference

### Root

The separator.

**Props**

| Name          | Description                                                                                                                                                                          | Type                         | Required | Default        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------- | -------- | -------------- |
| `as`          | The element or component this component should render as. Can be overwritten by asChild.                                                                                             | `AsTag \| Component`         | No       | `"div"`        |
| `asChild`     | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                    | `boolean`                    | No       | -              |
| `decorative`  | Whether or not the component is purely decorative. When true, accessibility-related attributes are updated so that that the rendered element is removed from the accessibility tree. | `boolean`                    | No       | -              |
| `orientation` | Orientation of the component. Either vertical or horizontal. Defaults to horizontal.                                                                                                 | `"vertical" \| "horizontal"` | No       | `"horizontal"` |

## Accessibility

Adheres to the [`separator` role requirements](https://www.w3.org/TR/wai-aria-1.2/#separator).
