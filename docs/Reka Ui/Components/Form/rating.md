---
url: /docs/components/rating.md
description: >-
  A star-rating input where the user selects a score, with support for
  fractional values.
---

# Rating

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together. `RatingRoot` exposes the list of `items`, and each `RatingItem` exposes the `steps` it is made of, so you render an indicator per step.

```vue
<script setup>
import { RatingItem, RatingItemIndicator, RatingRoot } from 'reka-ui'
</script>

<template>
  <RatingRoot v-slot="{ items }">
    <RatingItem v-for="item in items" :key="item" v-slot="{ steps }" :item="item">
      <RatingItemIndicator v-for="step in steps" :key="step" :step="step" />
    </RatingItem>
  </RatingRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a rating and provides the rating state. Renders a [Radio Group](/docs/components/radio-group) under the hood, so it supports form submission and keyboard navigation.

**Props**

| Name           | Description                                                                                                                                           | Type                         | Required | Default        |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------- | -------------- |
| `as`           | The element or component this component should render as. Can be overwritten by asChild.                                                              | `AsTag \| Component`         | No       | `"div"`        |
| `asChild`      | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.     | `boolean`                    | No       | -              |
| `clearable`    | When true, clicking the currently selected rating resets the value to 0.                                                                              | `boolean`                    | No       | -              |
| `defaultValue` | The rating value when initially rendered. Use when you do not need to control the state of the rating.                                                | `number`                     | No       | -              |
| `dir`          | The reading direction of the combobox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode. | `"ltr" \| "rtl"`             | No       | -              |
| `disabled`     | When true, prevents the user from interacting with radio items.                                                                                       | `boolean`                    | No       | -              |
| `hoverable`    | When true, the rating previews the value under the pointer on hover.                                                                                  | `boolean`                    | No       | -              |
| `length`       | The number of rating items to render.                                                                                                                 | `number`                     | No       | `5`            |
| `loop`         | When true, keyboard navigation will loop from last item to first, and vice versa.                                                                     | `boolean`                    | No       | -              |
| `modelValue`   | The controlled rating value. Can be bound with v-model.                                                                                               | `number`                     | No       | -              |
| `name`         | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                   | `string`                     | No       | -              |
| `orientation`  | The orientation of the component.                                                                                                                     | `"vertical" \| "horizontal"` | No       | `"horizontal"` |
| `required`     | When true, indicates that the user must set the value before the owning form can be submitted.                                                        | `boolean`                    | No       | -              |
| `step`         | The granularity each rating item is divided into.                                                                                                     | `1 \| 0.5 \| 0.25 \| 0.1`    | No       | `1`            |

**Events**

| Name                | Description                                             | Type                |
| ------------------- | ------------------------------------------------------- | ------------------- |
| `update:modelValue` | Event handler called when the radio group value changes | `[payload: number]` |

**Slots**

| Name         | Description | Type                  |
| ------------ | ----------- | --------------------- |
| `modelValue` |             | `number \| undefined` |
| `items`      |             | `number[]`            |

### Item

Wraps a single rating value (e.g. a single star). It computes the list of `steps` that compose this item based on the root's `step` prop, exposed via the default slot. Renders a `label` by default.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"label"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |
| `item`    | The 1-based index of this item within the rating (e.g. the 3rd star).                                                                             | `number`             | Yes      | -         |

**Slots**

| Name    | Description | Type       |
| ------- | ----------- | ---------- |
| `steps` |             | `number[]` |

### ItemIndicator

The interactive indicator rendered for each step of an item. It reflects whether the step is active based on the current (or hovered) value.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `step`    | The step value this indicator represents.                                                                                                         | `number`             | Yes      | -       |

To render partial steps (for `step` values below `1`), `RatingItemIndicator` exposes the following CSS variables:

| CSS Variable                      | Description                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| `--reka-rating-item-step-width`   | The width this step should occupy within the item, e.g. `50%` for a half step.        |
| `--reka-rating-item-step-opacity` | `1` when the step should be visible, `0` otherwise (used to stack overlapping steps). |
| `--reka-rating-item-step-z-index` | The stacking order of the step so smaller steps render above larger ones.             |

A typical fractional indicator clips its width and stacks steps using these variables:

```vue
<RatingItemIndicator
  :step="step"
  class="absolute overflow-hidden w-[var(--reka-rating-item-step-width)] opacity-[var(--reka-rating-item-step-opacity)] z-[var(--reka-rating-item-step-z-index)]"
/>
```

## Examples

### Fractional rating

Use the `step` prop to allow values smaller than `1`. Each `RatingItem` is then split into multiple `steps`, and each step renders its own indicator clipped with the exposed CSS variables.

```vue line=10
<script setup>
import { RatingItem, RatingItemIndicator, RatingRoot } from 'reka-ui'
import { ref } from 'vue'

const rating = ref(2.5)
</script>

<template>
  <RatingRoot v-slot="{ items }" v-model="rating" :step="0.5">
    <RatingItem v-for="item in items" :key="item" v-slot="{ steps }" :item="item" class="relative">
      <RatingItemIndicator
        v-for="step in steps"
        :key="step"
        :step="step"
        class="absolute overflow-hidden w-[var(--reka-rating-item-step-width)] opacity-[var(--reka-rating-item-step-opacity)] z-[var(--reka-rating-item-step-z-index)]"
      />
    </RatingItem>
  </RatingRoot>
</template>
```

### Clearable

Use the `clearable` prop to let users reset the rating to `0` by clicking the currently selected value again.

```vue line=4
<template>
  <RatingRoot v-model="rating" clearable>
    <!-- ... -->
  </RatingRoot>
</template>
```

### Hover preview

Use the `hoverable` prop to preview the value under the pointer before committing to it. The `RatingItemIndicator` exposes `data-state="active"` for every step at or below the hovered value.

```vue line=4
<template>
  <RatingRoot v-model="rating" hoverable>
    <!-- ... -->
  </RatingRoot>
</template>
```

### Custom length

Use the `length` prop to change how many items are rendered. It defaults to `5`.

```vue line=4
<template>
  <RatingRoot v-model="rating" :length="10">
    <!-- ... -->
  </RatingRoot>
</template>
```

### Read-only / disabled

Use the `disabled` prop to prevent interaction, for example when displaying an average rating.

```vue line=4
<template>
  <RatingRoot :default-value="4" disabled>
    <!-- ... -->
  </RatingRoot>
</template>
```

## Accessibility

Built on top of the [Radio Group](/docs/components/radio-group) primitive and adheres to the [Radio Group WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio). Provide an accessible label for each step via `aria-label` so screen reader users understand the value each indicator represents.

### Keyboard Interactions
