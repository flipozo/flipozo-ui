---
url: /docs/components/color-area.md
description: A two-dimensional area for selecting color values in a specific color space.
---

# Color Area

Alpha

## Features

## Installation

Install the component from your command line.

Looking for a complete color picker? Check out the [Color Picker example](/examples/color-picker) that combines Color Area, Color Slider, Color Field, and Color Swatch components.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { ColorAreaArea, ColorAreaRoot, ColorAreaThumb } from 'reka-ui'
</script>

<template>
  <ColorAreaRoot v-slot="{ style }">
    <ColorAreaArea :style="style">
      <ColorAreaThumb />
    </ColorAreaArea>
  </ColorAreaRoot>
</template>
```

## API Reference

### ColorAreaRoot

The root component that provides the color area context and state management.

**Props**

| Name           | Description                                                                                                                                       | Type                                                                                            | Required | Default        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------- | -------------- |
| `as`           | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                                                                            | No       | `"div"`        |
| `asChild`      | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                                                                       | No       | -              |
| `colorSpace`   | The color space to operate in.                                                                                                                    | `"hsl" \| "rgb" \| "hsb"`                                                                       | No       | `"hsl"`        |
| `defaultValue` | The default color value (uncontrolled).                                                                                                           | `string \| Color`                                                                               | No       | `"#ff0000"`    |
| `disabled`     | When true, prevents the user from interacting with the area.                                                                                      | `boolean`                                                                                       | No       | `false`        |
| `modelValue`   | The color value (controlled). Can be a hex string or Color object.                                                                                | `string \| Color`                                                                               | No       | -              |
| `name`         | The name of the field. Submitted with its owning form as part of a name/value pair.                                                               | `string`                                                                                        | No       | -              |
| `required`     | When true, indicates that the user must set the value before the owning form can be submitted.                                                    | `boolean`                                                                                       | No       | -              |
| `xChannel`     | Color channel for the horizontal (x) axis.                                                                                                        | `"hue" \| "saturation" \| "red" \| "green" \| "blue" \| "alpha" \| "lightness" \| "brightness"` | No       | `"hue"`        |
| `xName`        | The name of the x channel input element for form submission.                                                                                      | `string`                                                                                        | No       | -              |
| `yChannel`     | Color channel for the vertical (y) axis.                                                                                                          | `"hue" \| "saturation" \| "red" \| "green" \| "blue" \| "alpha" \| "lightness" \| "brightness"` | No       | `"saturation"` |
| `yName`        | The name of the y channel input element for form submission.                                                                                      | `string`                                                                                        | No       | -              |

**Events**

| Name                | Description                                                  | Type              |
| ------------------- | ------------------------------------------------------------ | ----------------- |
| `change`            |                                                              | `[value: string]` |
| `changeEnd`         |                                                              | `[value: string]` |
| `update:color`      |                                                              | `[value: Color]`  |
| `update:modelValue` | Event handler called when the value of the checkbox changes. | `[value: string]` |

**Slots**

| Name    | Description                                       | Type            |
| ------- | ------------------------------------------------- | --------------- |
| `style` | CSS styles for the color area background gradient | `CSSProperties` |

### ColorAreaArea

The interactive area component where users can select color values by clicking or dragging.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### ColorAreaThumb

The draggable thumb component that indicates the current position in the color area.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |

## Examples

### HSL Saturation/Lightness

A common use case for color area is selecting saturation and lightness in HSL color space.

```vue
<script setup>
import { ColorAreaArea, ColorAreaRoot, ColorAreaThumb } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorAreaRoot
    v-slot="{ style }"
    v-model="color"
    color-space="hsl"
    x-channel="saturation"
    y-channel="lightness"
  >
    <ColorAreaArea :style="style">
      <ColorAreaThumb />
    </ColorAreaArea>
  </ColorAreaRoot>
</template>
```

### RGB Red/Green Selector

Using RGB color space with red and green channels.

```vue
<script setup>
import { ColorAreaArea, ColorAreaRoot, ColorAreaThumb } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#ff0000')
</script>

<template>
  <ColorAreaRoot
    v-slot="{ style }"
    v-model="color"
    color-space="rgb"
    x-channel="red"
    y-channel="green"
  >
    <ColorAreaArea :style="style">
      <ColorAreaThumb />
    </ColorAreaArea>
  </ColorAreaRoot>
</template>
```

### Disabled State

Disable interaction with the color area.

```vue
<script setup>
import { ColorAreaArea, ColorAreaRoot, ColorAreaThumb } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorAreaRoot v-slot="{ style }" v-model="color" disabled>
    <ColorAreaArea :style="style">
      <ColorAreaThumb />
    </ColorAreaArea>
  </ColorAreaRoot>
</template>
```

## Accessibility

### Keyboard Interactions

| Key                | Description                                          |
| ------------------ | ---------------------------------------------------- |
| `ArrowLeft`        | Decreases the x-axis channel value by one step.      |
| `ArrowRight`       | Increases the x-axis channel value by one step.      |
| `ArrowUp`          | Increases the y-axis channel value by one step.      |
| `ArrowDown`        | Decreases the y-axis channel value by one step.      |
| `Shift + ArrowKey` | Changes values by 10 steps at a time.                |
| `PageUp`           | Increases the y-axis channel value by a larger step. |
| `PageDown`         | Decreases the y-axis channel value by a larger step. |
| `Home`             | Jumps left (decreases x-axis value).                 |
| `End`              | Jumps right (increases x-axis value).                |
