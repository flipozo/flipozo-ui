---
url: /docs/components/tag-group.md
description: >-
  A focusable list of tags that can be navigated, selected and removed with the
  keyboard.
---

# Tag Group

Alpha

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { TagGroupItem, TagGroupItemDelete, TagGroupItemText, TagGroupRoot } from 'reka-ui'
</script>

<template>
  <TagGroupRoot>
    <TagGroupItem>
      <TagGroupItemText />
      <TagGroupItemDelete />
    </TagGroupItem>
  </TagGroupRoot>
</template>
```

## API Reference

### Root

Contains all the tags. Renders a `grid`, or a `group` when there are no tags.

**Props**

| Name                     | Description                                                                                                                                            | Type                                  | Required | Default            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | -------- | ------------------ |
| `as`                     | The element or component this component should render as. Can be overwritten by asChild.                                                               | `AsTag \| Component`                  | No       | `"div"`            |
| `asChild`                | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.      | `boolean`                             | No       | -                  |
| `by`                     | Use this to compare objects by a particular field, or pass your own comparison function for complete control over how objects are compared.            | `string \| ((a: T, b: T) => boolean)` | No       | -                  |
| `defaultValue`           | The value of the selected tag(s) when initially rendered. Use when you do not need to control the selection.                                           | `T \| T[]`                            | No       | -                  |
| `dir`                    | The reading direction of the tag group when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode. | `"ltr" \| "rtl"`                      | No       | -                  |
| `disabled`               | When true, prevents the user from interacting with the tag group and all its tags.                                                                     | `boolean`                             | No       | -                  |
| `disallowEmptySelection` | When true, the user cannot deselect the last selected tag.                                                                                             | `boolean`                             | No       | -                  |
| `escapeKeyBehavior`      | Whether pressing Escape clears the selection.                                                                                                          | `"none" \| "clearSelection"`          | No       | `"clearSelection"` |
| `loop`                   | When true, keyboard navigation will loop from last tag to first, and vice versa.                                                                       | `boolean`                             | No       | `true`             |
| `modelValue`             | The controlled value of the selected tag(s). Can be binded with v-model. An array when selectionMode is multiple.                                      | `T \| T[]`                            | No       | -                  |
| `selectionMode`          | The type of selection that is allowed. Tags are not selectable when none.                                                                              | `"single" \| "multiple" \| "none"`    | No       | `"none"`           |

**Events**

| Name                | Description                                                                                                                                                                                  | Type                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `remove`            | Event handler called when the user removes tags, with the values to remove. Tags are only removable when this event has a listener; remove the values from your own list to remove the tags. | `[values: T[]]`     |
| `update:modelValue` | Event handler called when the selection changes.                                                                                                                                             | `[value: T \| T[]]` |

**Slots**

| Name         | Description               | Type                    |
| ------------ | ------------------------- | ----------------------- |
| `modelValue` | Current selected value(s) | `T \| T[] \| undefined` |

### Item

A tag. Pressing Delete or Backspace on it removes it.

**Props**

| Name        | Description                                                                                                                                       | Type                 | Required | Default |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`        | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`   | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `disabled`  | When true, prevents the user from interacting with the tag.                                                                                       | `boolean`            | No       | -       |
| `textValue` | A string representation of the tag's contents, used for typeahead and as the tag's accessible name. Defaults to the text of TagGroupItemText.     | `string`             | No       | -       |
| `value`     | The unique value of the tag.                                                                                                                      | `T`                  | Yes      | -       |

**Slots**

| Name       | Description                 | Type      |
| ---------- | --------------------------- | --------- |
| `selected` | Whether the tag is selected | `boolean` |
| `disabled` | Whether the tag is disabled | `boolean` |

### ItemText

The text of the tag. Used for typeahead unless the item has a `textValue`.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |

### ItemDelete

The button that removes its tag. It is labelled "Remove" followed by the tag's name; pass an `aria-label` to translate it.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |
| `disabled` | When true, prevents the user from interacting with the delete button.                                                                             | `boolean`            | No       | -          |

## Examples

### Removing tags

Tags are removable when you listen to the `remove` event. It receives the values to remove, which you remove from your own list. Removing a selected tag with the keyboard removes every selected tag.

```vue line=5-7,11
<script setup>
import { ref } from 'vue'

const tags = ref(['News', 'Travel', 'Gaming'])
function onRemove(values) {
  tags.value = tags.value.filter((tag) => !values.includes(tag))
}
</script>

<template>
  <TagGroupRoot aria-label="Categories" @remove="onRemove">
    <TagGroupItem v-for="tag in tags" :key="tag" :value="tag">
      <TagGroupItemText>{{ tag }}</TagGroupItemText>
      <TagGroupItemDelete>×</TagGroupItemDelete>
    </TagGroupItem>
  </TagGroupRoot>
</template>
```

### Selection

Set `selectionMode` to `single` or `multiple` to make tags selectable with a click, Space or Enter. `v-model` holds the selected value, or an array of values when `multiple`.

```vue line=2,5
<template>
  <TagGroupRoot v-model="selected" selection-mode="multiple" aria-label="Amenities">
    <TagGroupItem v-for="amenity in amenities" :key="amenity" :value="amenity">
      <TagGroupItemText>{{ amenity }}</TagGroupItemText>
    </TagGroupItem>
  </TagGroupRoot>
</template>
```

### Empty state

When there are no tags, the root renders as a focusable `group` with a `data-empty` attribute. Render any empty content inside it.

```vue line=6
<template>
  <TagGroupRoot aria-label="Categories" @remove="onRemove">
    <TagGroupItem v-for="tag in tags" :key="tag" :value="tag">
      <TagGroupItemText>{{ tag }}</TagGroupItemText>
    </TagGroupItem>
    <span v-if="!tags.length">No categories</span>
  </TagGroupRoot>
</template>
```

### With a label and description

Place the root in a `FieldRoot` to label and describe it.

```vue line=2-3,7
<template>
  <FieldRoot>
    <FieldLabel :native-label="false"> Categories </FieldLabel>
    <TagGroupRoot @remove="onRemove">
      <!-- ... -->
    </TagGroupRoot>
    <FieldDescription>Your selected categories.</FieldDescription>
  </FieldRoot>
</template>
```

## Accessibility

Adheres to the [Grid WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/), with each tag a `row`. When using `asChild` on `TagGroupItem`, wrap the tag's content in an element with `role="gridcell"`.

### Keyboard Interactions
