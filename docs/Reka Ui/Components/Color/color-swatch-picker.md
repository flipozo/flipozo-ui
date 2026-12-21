---
url: /docs/components/color-swatch-picker.md
description: >-
  A component that allows users to select from a set of predefined colors, often
  used for themes or branding.
---

# Color Swatch Picker

Alpha

## Features

## Installation

Install the component from your command line.

Looking for a complete color picker? Check out the [Color Picker example](/examples/color-picker) that combines Color Area, Color Slider, Color Field, and Color Swatch components.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import {
  ColorSwatchPickerItem,
  ColorSwatchPickerItemIndicator,
  ColorSwatchPickerItemSwatch,
  ColorSwatchPickerRoot,
} from 'reka-ui'
</script>

<template>
  <ColorSwatchPickerRoot>
    <ColorSwatchPickerItem value="#ff0000">
      <ColorSwatchPickerItemSwatch />
      <ColorSwatchPickerItemIndicator />
    </ColorSwatchPickerItem>
    <ColorSwatchPickerItem value="#00ff00">
      <ColorSwatchPickerItemSwatch />
      <ColorSwatchPickerItemIndicator />
    </ColorSwatchPickerItem>
    <ColorSwatchPickerItem value="#0000ff">
      <ColorSwatchPickerItemSwatch />
      <ColorSwatchPickerItemIndicator />
    </ColorSwatchPickerItem>
  </ColorSwatchPickerRoot>
</template>
```

## API Reference

### ColorSwatchPickerRoot

The main component that displays a color swatch picker.

**Props**

| Name                | Description                                                                                                                                                                                                                                                   | Type                         | Required | Default        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------- | -------------- |
| `as`                | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                      | `AsTag \| Component`         | No       | `"div"`        |
| `asChild`           | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                             | `boolean`                    | No       | -              |
| `defaultValue`      | The value of the listbox when initially rendered. Use when you do not need to control the state of the Listbox                                                                                                                                                | `string \| string[]`         | No       | -              |
| `dir`               | The reading direction of the listbox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode.                                                                                                          | `"ltr" \| "rtl"`             | No       | `"ltr"`        |
| `disabled`          | When true, prevents the user from interacting with listbox                                                                                                                                                                                                    | `boolean`                    | No       | `false`        |
| `highlightOnHover`  | When true, hover over item will trigger highlight                                                                                                                                                                                                             | `boolean`                    | No       | -              |
| `loop`              | When true, keyboard navigation will loop from last item to first, and vice versa.                                                                                                                                                                             | `boolean`                    | No       | `false`        |
| `max`               | Maximum number of options the user can select. Only applies when multiple is true. A selection that would go over it (click, Enter, range or select-all) is blocked and emits invalid. 0 means no limit. It does not clamp a modelValue set programmatically. | `number`                     | No       | -              |
| `modelValue`        | The controlled value of the listbox. Can be binded with v-model.                                                                                                                                                                                              | `string \| string[]`         | No       | -              |
| `multiple`          | Whether multiple options can be selected or not.                                                                                                                                                                                                              | `boolean`                    | No       | -              |
| `name`              | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                                                                                                                           | `string`                     | No       | -              |
| `orientation`       | The orientation of the listbox. Mainly so arrow navigation is done accordingly (left & right vs. up & down)                                                                                                                                                   | `"vertical" \| "horizontal"` | No       | `"horizontal"` |
| `required`          | When true, indicates that the user must set the value before the owning form can be submitted.                                                                                                                                                                | `boolean`                    | No       | -              |
| `selectionBehavior` | How multiple selection should behave in the collection.                                                                                                                                                                                                       | `"replace" \| "toggle"`      | No       | -              |

**Events**

| Name                | Description                                                                                                                   | Type                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `entryFocus`        | Event handler called when container is being focused. Can be prevented.                                                       | `[event: CustomEvent<any>]`                                |
| `highlight`         | Event handler when highlighted element changes.                                                                               | `[payload: { ref: HTMLElement; value: AcceptableValue; }]` |
| `invalid`           | Event handler called when a selection is blocked because it would go over max. The payload is the first value over the limit. | `[payload: AcceptableValue]`                               |
| `leave`             | Event handler called when the mouse leave the container                                                                       | `[event: Event]`                                           |
| `update:modelValue` | Event handler called when the value changes.                                                                                  | `[value: AcceptableValue]`                                 |

**Slots**

| Name         | Description | Type                              |
| ------------ | ----------- | --------------------------------- |
| `modelValue` |             | `string \| string[] \| undefined` |

### ColorSwatchPickerItem

The item that represents a selectable color swatch.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `disabled` | When true, prevents the user from interacting with the item.                                                                                      | `boolean`            | No       | -       |
| `value`    | The color to display in the swatch as a hex string. Example: #16a372 or #ff5733.                                                                  | `string`             | Yes      | -       |

**Events**

| Name     | Description                                                                                        | Type                                    |
| -------- | -------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `select` | Event handler called when the selecting item. It can be prevented by calling event.preventDefault. | `[event: SelectEvent<AcceptableValue>]` |

**Slots**

| Name       | Description                            | Type      |
| ---------- | -------------------------------------- | --------- |
| `selected` | Whether the item is currently selected | `boolean` |

### ColorSwatchPickerItemSwatch

The component that displays the color swatch within an item.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `label`   | Optional accessible label for the color. If omitted, the color name will be derived from the color value.                                         | `string`             | No       | -       |

### ColorSwatchPickerItemIndicator

The component that indicates the selected color swatch within an item.

**Props**

| Name         | Description                                                                                                                                       | Type                 | Required | Default |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`         | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `forceMount` | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                               | `boolean`            | No       | -       |

## Accessibility

Adheres to the [Listbox WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/). The root renders with `role="listbox"` and each item with `role="option"`, labelled with the name of its color. These names are approximate, so similar shades can end up with the same one; pass your own `aria-label` to the items when the palette needs more precise names. The picker itself has no built-in label, so give `ColorSwatchPickerRoot` an accessible name with `aria-label` or `aria-labelledby`.

Focus is managed with a roving tabindex, so the picker is a single tab stop. Moving focus with the arrow keys does not change the selection; press Space or Enter to select. The one exception is `multiple` combined with `selectionBehavior="replace"`, where holding Shift while moving focus extends the selection from the item you last selected, as long as the range stays within `max` when one is set.

### Keyboard Interactions
