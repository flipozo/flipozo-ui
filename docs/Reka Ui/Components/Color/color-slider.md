---
url: /docs/components/color-slider.md
description: A slider control for adjusting individual color channels.
---

# Color Slider

Alpha

## Features

## Installation

Install the component from your command line.

Looking for a complete color picker? Check out the [Color Picker example](/examples/color-picker) that combines Color Area, Color Slider, Color Field, and Color Swatch components.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { ColorSliderRoot, ColorSliderThumb, ColorSliderTrack } from 'reka-ui'
</script>

<template>
  <ColorSliderRoot channel="hue">
    <ColorSliderTrack />
    <ColorSliderThumb />
  </ColorSliderRoot>
</template>
```

## API Reference

### ColorSliderRoot

The root component that provides the slider functionality and context.

**Props**

| Name           | Description                                                                                                                                       | Type                                                                                            | Required | Default        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------- | -------------- |
| `as`           | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                                                                            | No       | `"span"`       |
| `asChild`      | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                                                                       | No       | -              |
| `channel`      | The color channel that this slider manipulates.                                                                                                   | `"hue" \| "saturation" \| "red" \| "green" \| "blue" \| "alpha" \| "lightness" \| "brightness"` | Yes      | -              |
| `colorSpace`   | The color space to operate in.                                                                                                                    | `"hsl" \| "rgb" \| "hsb"`                                                                       | No       | `"hsl"`        |
| `defaultValue` | The default color value (uncontrolled).                                                                                                           | `string \| Color`                                                                               | No       | `"#000000"`    |
| `dir`          | The reading direction of the slider.                                                                                                              | `"ltr" \| "rtl"`                                                                                | No       | -              |
| `disabled`     | When true, prevents the user from interacting with the slider.                                                                                    | `boolean`                                                                                       | No       | `false`        |
| `inverted`     | Whether the slider is visually inverted.                                                                                                          | `boolean`                                                                                       | No       | `false`        |
| `modelValue`   | The color value (controlled). Can be a hex string or Color object.                                                                                | `string \| Color`                                                                               | No       | -              |
| `name`         | The name of the field. Submitted with its owning form as part of a name/value pair.                                                               | `string`                                                                                        | No       | -              |
| `orientation`  | The orientation of the slider.                                                                                                                    | `"vertical" \| "horizontal"`                                                                    | No       | `"horizontal"` |
| `required`     | When true, indicates that the user must set the value before the owning form can be submitted.                                                    | `boolean`                                                                                       | No       | -              |
| `step`         | Custom step value for increment/decrement. Defaults to the channel's natural step.                                                                | `number`                                                                                        | No       | -              |

**Events**

| Name                | Description                                                  | Type                       |
| ------------------- | ------------------------------------------------------------ | -------------------------- |
| `change`            |                                                              | `[value: string]`          |
| `changeEnd`         |                                                              | `[value: string]`          |
| `update:color`      |                                                              | `[value: Color]`           |
| `update:modelValue` | Event handler called when the value of the checkbox changes. | `[value: string \| Color]` |

### ColorSliderTrack

The track component that displays the color gradient background.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |

### ColorSliderThumb

The draggable thumb component for selecting values.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |

**Slots**

| Name           | Description                              | Type     |
| -------------- | ---------------------------------------- | -------- |
| `channelName`  | The display name of the current channel  | `string` |
| `channelValue` | The current numeric value of the channel | `number` |

## Examples

### Hue Slider

A horizontal hue slider in HSL color space.

```vue
<script setup>
import { ColorSliderRoot, ColorSliderThumb, ColorSliderTrack } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorSliderRoot v-model="color" channel="hue" color-space="hsl">
    <ColorSliderTrack />
    <ColorSliderThumb />
  </ColorSliderRoot>
</template>
```

### Alpha Channel

Slider for adjusting the alpha (opacity) channel.

```vue
<script setup>
import { ColorSliderRoot, ColorSliderThumb, ColorSliderTrack } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorSliderRoot v-model="color" channel="alpha">
    <ColorSliderTrack />
    <ColorSliderThumb />
  </ColorSliderRoot>
</template>
```

### Vertical Orientation

A vertical slider for space-constrained layouts.

```vue
<script setup>
import { ColorSliderRoot, ColorSliderThumb, ColorSliderTrack } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorSliderRoot v-model="color" channel="lightness" orientation="vertical" class="h-[200px]">
    <ColorSliderTrack />
    <ColorSliderThumb />
  </ColorSliderRoot>
</template>
```

### RGB Channel Sliders

Sliders for individual RGB channels.

```vue
<script setup>
import { ColorSliderRoot, ColorSliderThumb, ColorSliderTrack } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <div class="flex flex-col gap-4">
    <ColorSliderRoot v-model="color" channel="red" color-space="rgb">
      <ColorSliderTrack />
      <ColorSliderThumb />
    </ColorSliderRoot>

    <ColorSliderRoot v-model="color" channel="green" color-space="rgb">
      <ColorSliderTrack />
      <ColorSliderThumb />
    </ColorSliderRoot>

    <ColorSliderRoot v-model="color" channel="blue" color-space="rgb">
      <ColorSliderTrack />
      <ColorSliderThumb />
    </ColorSliderRoot>
  </div>
</template>
```

### Custom Step Value

Use a custom step increment for finer or coarser control.

```vue
<script setup>
import { ColorSliderRoot, ColorSliderThumb, ColorSliderTrack } from 'reka-ui'
import { ref } from 'vue'

const color = ref('#3b82f6')
</script>

<template>
  <ColorSliderRoot v-model="color" channel="hue" :step="5">
    <ColorSliderTrack />
    <ColorSliderThumb />
  </ColorSliderRoot>
</template>
```

## Accessibility

### Keyboard Interactions

| Key          | Description                                    |
| ------------ | ---------------------------------------------- |
| `ArrowLeft`  | Decreases the value in horizontal orientation. |
| `ArrowRight` | Increases the value in horizontal orientation. |
| `ArrowUp`    | Increases the value in vertical orientation.   |
| `ArrowDown`  | Decreases the value in vertical orientation.   |
| `PageUp`     | Increases the value by a larger step.          |
| `PageDown`   | Decreases the value by a larger step.          |
| `Home`       | Sets the value to minimum.                     |
| `End`        | Sets the value to maximum.                     |
