---
url: /docs/utilities/roving-focus.md
description: >-
  Utility component that implements the roving tabindex method to manage focus
  between items.
---

# Roving Focus

Learn more about roving tabindex in [Keyboard Navigation Inside Composite Components](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#x6-6-keyboard-navigation-inside-components)

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { RovingFocusGroup, RovingFocusItem } from 'reka-ui'
</script>

<template>
  <RovingFocusGroup>
    <RovingFocusItem />
  </RovingFocusGroup>
</template>
```

## API Reference

### Group

Contains all the parts of a Roving Focus

**Props**

| Name                        | Description                                                                                                                                       | Type                         | Required | Default |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------- | ------- |
| `as`                        | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`         | No       | `"div"` |
| `asChild`                   | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                    | No       | -       |
| `currentTabStopId`          | The controlled value of the current stop item. Can be binded as v-model.                                                                          | `string \| null`             | No       | -       |
| `defaultCurrentTabStopId`   | The value of the current stop item. Use when you do not need to control the state of the stop item.                                               | `string`                     | No       | -       |
| `dir`                       | The direction of navigation between items.                                                                                                        | `"ltr" \| "rtl"`             | No       | -       |
| `loop`                      | Whether keyboard navigation should loop around                                                                                                    | `boolean`                    | No       | `false` |
| `orientation`               | The orientation of the group. Mainly so arrow navigation is done accordingly (left & right vs. up & down)                                         | `"vertical" \| "horizontal"` | No       | -       |
| `preventScrollOnEntryFocus` | When true, will prevent scrolling to the focus item when focused.                                                                                 | `boolean`                    | No       | `false` |

**Events**

| Name                      | Description                                                             | Type                      |
| ------------------------- | ----------------------------------------------------------------------- | ------------------------- |
| `entryFocus`              | Event handler called when container is being focused. Can be prevented. | `[event: Event]`          |
| `update:currentTabStopId` |                                                                         | `[value: string \| null]` |

**Methods**

| Name       | Description | Type                                                                                   |
| ---------- | ----------- | -------------------------------------------------------------------------------------- |
| `getItems` |             | `(includeDisabledItem?: boolean \| undefined) => { ref: HTMLElement; value?: any; }[]` |

### Item

The item that would inherit the roving tabindex

**Props**

| Name            | Description                                                                                                                                       | Type                 | Required | Default  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `active`        | When true, item will be initially focused.                                                                                                        | `boolean`            | No       | -        |
| `allowShiftKey` | When true, shift + arrow key will allow focusing on next/previous item.                                                                           | `boolean`            | No       | -        |
| `as`            | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild`       | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |
| `focusable`     | When false, item will not be focusable.                                                                                                           | `boolean`            | No       | `true`   |
| `tabStopId`     |                                                                                                                                                   | `string`             | No       | -        |

## Examples

### Vertical orientation

```vue{2}
<template>
  <RovingFocusGroup :orientation="'vertical'">
    …
  </RovingFocusGroup>
</template>
```

### Loop

Use `loop` property to enable roving from last item to the first item, and vice versa.

```vue{2}
<template>
  <RovingFocusGroup loop>
    …
  </RovingFocusGroup>
</template>
```

### Initial focus item

Set `active` prop to item to initially focused item.

```vue{4}
<template>
  <RovingFocusGroup>
    <RovingFocusItem>1</RovingFocusItem>
    <RovingFocusItem active>2</RovingFocusItem>
    <RovingFocusItem>3</RovingFocusItem>
  </RovingFocusGroup>
</template>
```

### Unfocusable item

Set `focusable="false"` prop to item will prevent them from being focused.

```vue{4}
<template>
  <RovingFocusGroup>
    <RovingFocusItem>1</RovingFocusItem>
    <RovingFocusItem :focusable="false">2</RovingFocusItem>
    <RovingFocusItem>3</RovingFocusItem>
  </RovingFocusGroup>
</template>
```

## Accessibility

Adheres to the [Keyboard Navigation Inside Composite Components](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#x6-6-keyboard-navigation-inside-components).

### Keyboard Interactions
