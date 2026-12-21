---
url: /docs/components/color-swatch.md
description: >-
  A predefined color block that allows users to quickly select commonly used or
  brand-specific colors.
---

# Color Swatch

Alpha

## Features

## Installation

Install the component from your command line.

Looking for a complete color picker? Check out the [Color Picker example](/examples/color-picker) that combines Color Area, Color Slider, Color Field, and Color Swatch components.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { ColorSwatch } from 'reka-ui'
</script>

<template>
  <ColorSwatch color="#ff0000" />
</template>
```

## API Reference

### ColorSwatch

The main component that displays a color swatch.

**Props**

| Name      | Description                                                                                                                                          | Type                 | Required | Default |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                             | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.    | `boolean`            | No       | -       |
| `color`   | The color to display in the swatch as a hex string or Color object. Example: #16a372, #ff5733, or { space: 'hsl', h: 120, s: 100, l: 50, alpha: 1 }. | `string \| Color`    | No       | `""`    |
| `label`   | Optional accessible label for the color. If omitted, the color name will be derived from the color value.                                            | `string`             | No       | -       |

**Slots**

| Name    | Description | Type     |
| ------- | ----------- | -------- |
| `color` |             | `string` |
| `alpha` |             | `number` |

## Accessibility

The swatch renders with `role="img"` and `aria-roledescription="color swatch"`. Its accessible name is the `label` prop when provided, otherwise a color name derived from the `color` value (`transparent` when there is no color or it is fully transparent).

### Keyboard Interactions

Color Swatch is a static element. It is not focusable and has no keyboard interaction.
