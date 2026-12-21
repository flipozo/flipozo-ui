---
url: /docs/components/label.md
description: Renders an accessible label associated with controls.
---

# Label

## Features

## Installation

Install the component from your command line.

## Anatomy

Import the component.

```vue
<script setup>
import { Label } from 'reka-ui'
</script>

<template>
  <Label />
</template>
```

## API Reference

### Root

Contains the content for the label.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"label"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |
| `for`     | The id of the element the label is associated with.                                                                                               | `string`             | No       | -         |

## Accessibility

This component is based on the native `label` element, it will automatically apply the correct labelling when wrapping controls or using the `for` attribute. For your own custom controls to work correctly, ensure they use native elements such as `button` or `input` as a base.
