---
url: /docs/components/slider-area.md
description: A two-dimensional input where the user selects a point within a given region.
---

# Slider Area

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'reka-ui'
</script>

<template>
  <SliderAreaRoot>
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a slider area. It will render an `input` when used within a `form` to ensure events propagate correctly.

**Props**

| Name                     | Description                                                                                                                                                                               | Type                      | Required | Default                  |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | -------- | ------------------------ |
| `as`                     | The element or component this component should render as. Can be overwritten by asChild.                                                                                                  | `AsTag \| Component`      | No       | `"div"`                  |
| `asChild`                | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                         | `boolean`                 | No       | -                        |
| `defaultValue`           | The value of the slider area when initially rendered. Use when you do not need to control the state.                                                                                      | `number[][]`              | No       | `[[0, 0]] as number[][]` |
| `dir`                    | The reading direction. If omitted, inherits globally from ConfigProvider or assumes LTR.                                                                                                  | `"ltr" \| "rtl"`          | No       | -                        |
| `disabled`               | When true, prevents the user from interacting with the slider area.                                                                                                                       | `boolean`                 | No       | `false`                  |
| `invertedX`              | Whether the X axis is visually inverted.                                                                                                                                                  | `boolean`                 | No       | `false`                  |
| `invertedY`              | Whether the Y axis is visually inverted.                                                                                                                                                  | `boolean`                 | No       | `false`                  |
| `maxX`                   | The maximum value for the X axis.                                                                                                                                                         | `number`                  | No       | `100`                    |
| `maxY`                   | The maximum value for the Y axis.                                                                                                                                                         | `number`                  | No       | `100`                    |
| `minX`                   | The minimum value for the X axis.                                                                                                                                                         | `number`                  | No       | `0`                      |
| `minXStepsBetweenThumbs` | The minimum permitted steps between multiple thumbs on the X axis.                                                                                                                        | `number`                  | No       | `0`                      |
| `minY`                   | The minimum value for the Y axis.                                                                                                                                                         | `number`                  | No       | `0`                      |
| `minYStepsBetweenThumbs` | The minimum permitted steps between multiple thumbs on the Y axis.                                                                                                                        | `number`                  | No       | `0`                      |
| `modelValue`             | The controlled value of the slider area. Can be bind as v-model.                                                                                                                          | `number[][] \| null`      | No       | -                        |
| `name`                   | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                                                       | `string`                  | No       | -                        |
| `required`               | When true, indicates that the user must set the value before the owning form can be submitted.                                                                                            | `boolean`                 | No       | -                        |
| `stepX`                  | The stepping interval for the X axis.                                                                                                                                                     | `number`                  | No       | `1`                      |
| `stepY`                  | The stepping interval for the Y axis.                                                                                                                                                     | `number`                  | No       | `1`                      |
| `thumbAlignment`         | The alignment of the slider area thumb. contain: thumbs will be contained within the bounds of the track. overflow: thumbs will not be bound by the track. No extra offset will be added. | `"overflow" \| "contain"` | No       | `"overflow"`             |

**Events**

| Name                | Description                                                               | Type                    |
| ------------------- | ------------------------------------------------------------------------- | ----------------------- |
| `update:modelValue` | Event handler called when the slider area value changes                   | `[payload: number[][]]` |
| `valueCommit`       | Event handler called when the value changes at the end of an interaction. | `[payload: number[][]]` |

**Slots**

| Name         | Description                | Type                 |
| ------------ | -------------------------- | -------------------- |
| `modelValue` | Current slider area values | `number[][] \| null` |

### Area

The visual area that represents the 2D range. Must live inside `SliderAreaRoot`. Typically styled with a background color or gradient. Contains the `SliderAreaRegion`.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Region

The region part. Must live inside `SliderAreaArea`. Represents the bounding box of all thumbs — for a single thumb it spans from the origin to the thumb position, and for multiple thumbs it spans from the minimum to the maximum thumb position on each axis.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |

### Thumb

A draggable thumb that positions itself within the 2D area. It has `role="slider"` and handles focus and keyboard navigation for both axes. You can render multiple thumbs.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

## Examples

### Define step size

Use the `stepX` and `stepY` props to increase the stepping interval for each axis.

```vue line=9-10
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'reka-ui'
</script>

<template>
  <SliderAreaRoot :default-value="[[50, 50]]" :step-x="10" :step-y="10">
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Custom axis ranges

Use the `minX`, `maxX`, `minY`, and `maxY` props to define custom ranges for each axis.

```vue line=8-11
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'reka-ui'
</script>

<template>
  <SliderAreaRoot :min-x="0" :max-x="360" :min-y="0" :max-y="100" :default-value="[[180, 50]]">
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Multiple thumbs

Add multiple `SliderAreaThumb` components to create a multi-point slider area.

```vue line=7,16-17
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'reka-ui'
</script>

<template>
  <SliderAreaRoot
    :default-value="[
      [25, 25],
      [75, 75],
    ]"
  >
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Prevent thumb overlap

Use `minXStepsBetweenThumbs` and `minYStepsBetweenThumbs` to enforce a minimum distance between thumbs on each axis. Each axis is constrained independently — restricting one axis does not prevent movement on the other.

```vue line=10-11
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'reka-ui'
</script>

<template>
  <SliderAreaRoot
    :default-value="[
      [25, 25],
      [75, 75],
    ]"
    :step-x="10"
    :step-y="10"
    :min-x-steps-between-thumbs="1"
    :min-y-steps-between-thumbs="1"
  >
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Inverted axes

Use the `invertedX` and `invertedY` props to invert the direction of each axis.

```vue line=9-10
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'reka-ui'
</script>

<template>
  <SliderAreaRoot :default-value="[[20, 30]]" inverted-x inverted-y>
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Thumb alignment

Use the `thumbAlignment` prop to control how the thumb is positioned relative to the track edges.

- `overflow` (default): the thumb can visually overflow the track boundaries.
- `contain`: the thumb is contained within the track boundaries.

```vue line=9
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'reka-ui'
</script>

<template>
  <SliderAreaRoot :default-value="[[50, 50]]" thumb-alignment="contain">
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

## Accessibility

Adheres to the [Slider WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider).

### Keyboard Interactions

#### Inverted axes

When axes are inverted, some keyboard controls are inverted as well:

- When invertedX is set (or dir is rtl), ArrowRight, ArrowLeft, Shift + ArrowRight, and Shift + ArrowLeft are inverted.
- When invertedY is set, ArrowUp, ArrowDown, PageUp, PageDown, Shift + ArrowUp, and Shift + ArrowDown are inverted.

## Custom APIs

Create your own API by abstracting the primitive parts into your own component.

### Abstract all parts

This example abstracts all of the `SliderArea` parts so it can be used as a self-closing element.

#### Usage

```vue
<script setup lang="ts">
import { SliderArea } from './your-slider-area'
</script>

<template>
  <SliderArea :default-value="[[50, 50]]" />
</template>
```

#### Implementation

```ts
// your-slider-area.ts
export { default as SliderArea } from './SliderArea.vue'
```

```vue
<!-- SliderArea.vue -->
<script setup lang="ts">
import type { SliderAreaRootEmits, SliderAreaRootProps } from 'reka-ui'
import {
  SliderAreaArea,
  SliderAreaRegion,
  SliderAreaRoot,
  SliderAreaThumb,
  useForwardPropsEmits,
} from 'reka-ui'

const props = defineProps<SliderAreaRootProps>()
const emits = defineEmits<SliderAreaRootEmits>()

const forward = useForwardPropsEmits(props, emits)
</script>

<template>
  <SliderAreaRoot v-slot="{ modelValue }" v-bind="forward">
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>

    <SliderAreaThumb v-for="(_, i) in modelValue" :key="i" />
  </SliderAreaRoot>
</template>
```

## Caveats

### Mouse events are not fired

Because of a limitation in the implementation, the following example won't work as expected and the `@mousedown` and `@mouseup` event handlers won't be fired:

```vue
<SliderAreaRoot
  @mousedown="
    () => {
      console.log('onMouseDown')
    }
  "
  @mouseup="
    () => {
      console.log('onMouseUp')
    }
  "
>
  …
</SliderAreaRoot>
```

We recommend using pointer events instead (eg. `@pointerdown`, `@pointerup`). Regardless of the above limitation, these events are better suited for cross-platform/device handling as they are fired for all pointer input types (mouse, touch, pen, etc.).
