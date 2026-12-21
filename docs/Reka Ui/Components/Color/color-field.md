---
url: /docs/components/color-field.md
description: An input field for entering and editing color values in various formats.
---

# Color Field

Alpha

## Features

## Installation

Install the component from your command line.

Looking for a complete color picker? Check out the [Color Picker example](/examples/color-picker) that combines Color Area, Color Slider, Color Field, and Color Swatch components.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { ColorFieldInput, ColorFieldRoot } from 'reka-ui'
</script>

<template>
  <ColorFieldRoot>
    <ColorFieldInput />
  </ColorFieldRoot>
</template>
```

## API Reference

### ColorFieldRoot

The root component that provides the color field context and state management.

**Props**

| Name                 | Description                                                                                                                                       | Type                                                                                            | Required | Default     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------- | ----------- |
| `as`                 | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                                                                            | No       | `"div"`     |
| `asChild`            | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                                                                       | No       | -           |
| `channel`            | The color channel to display. If not provided, displays hex value.                                                                                | `"hue" \| "saturation" \| "red" \| "green" \| "blue" \| "alpha" \| "lightness" \| "brightness"` | No       | -           |
| `colorSpace`         | The color space to operate in when displaying a channel.                                                                                          | `"hsl" \| "rgb" \| "hsb"`                                                                       | No       | `"hsl"`     |
| `defaultValue`       | The default color value (uncontrolled).                                                                                                           | `string \| Color`                                                                               | No       | `"#000000"` |
| `disabled`           | When true, prevents the user from interacting with the field.                                                                                     | `boolean`                                                                                       | No       | `false`     |
| `disableWheelChange` | When true, prevents the value from changing on wheel scroll.                                                                                      | `boolean`                                                                                       | No       | `false`     |
| `locale`             | The locale to use for number formatting.                                                                                                          | `string`                                                                                        | No       | -           |
| `modelValue`         | The color value (controlled). Can be a hex string or Color object.                                                                                | `string \| Color`                                                                               | No       | -           |
| `name`               | The name of the field. Submitted with its owning form as part of a name/value pair.                                                               | `string`                                                                                        | No       | -           |
| `placeholder`        | Placeholder text when the field is empty.                                                                                                         | `string`                                                                                        | No       | -           |
| `readonly`           | When true, the field is read-only.                                                                                                                | `boolean`                                                                                       | No       | `false`     |
| `required`           | When true, indicates that the user must set the value before the owning form can be submitted.                                                    | `boolean`                                                                                       | No       | -           |
| `step`               | Custom step value for increment/decrement. Defaults to channel step or 1 for hex.                                                                 | `number`                                                                                        | No       | -           |

**Events**

| Name                | Description                                                  | Type              |
| ------------------- | ------------------------------------------------------------ | ----------------- |
| `update:color`      |                                                              | `[value: Color]`  |
| `update:modelValue` | Event handler called when the value of the checkbox changes. | `[value: string]` |

### ColorFieldInput

The input element for entering color values.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"input"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |

## Examples

### Hex Color Input

Basic hex color input field.

```vue
<script setup>
import { ColorFieldInput, ColorFieldRoot } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorFieldRoot v-model="color">
    <ColorFieldInput />
  </ColorFieldRoot>
</template>
```

### Channel Input

Input for a specific color channel (e.g., hue).

```vue
<script setup>
import { ColorFieldInput, ColorFieldRoot } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorFieldRoot v-model="color" color-space="hsl" channel="hue">
    <ColorFieldInput />
  </ColorFieldRoot>
</template>
```

### With Wheel Control Disabled

Prevent changing values with mouse wheel.

```vue
<script setup>
import { ColorFieldInput, ColorFieldRoot } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorFieldRoot v-model="color" disable-wheel-change>
    <ColorFieldInput />
  </ColorFieldRoot>
</template>
```

### Read-only Mode

Display the color value without allowing edits.

```vue
<script setup>
import { ColorFieldInput, ColorFieldRoot } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorFieldRoot v-model="color" readonly>
    <ColorFieldInput />
  </ColorFieldRoot>
</template>
```

## Accessibility

### Keyboard Interactions

| Key         | Description                      |
| ----------- | -------------------------------- |
| `ArrowUp`   | Increases the value by one step. |
| `ArrowDown` | Decreases the value by one step. |
| `PageUp`    | Increases the value by 10 steps. |
| `PageDown`  | Decreases the value by 10 steps. |
| `Home`      | Sets the value to minimum.       |
| `End`       | Sets the value to maximum.       |
| `Enter`     | Commits the current input value. |
