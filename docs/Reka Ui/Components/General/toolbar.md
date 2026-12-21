---
url: /docs/components/toolbar.md
description: >-
  A container for grouping a set of controls, such as buttons, toggle groups or
  dropdown menus.
---

# Toolbar

## Features

## Installation

Install the component from your command line.

## Anatomy

Import the component.

```vue
<script setup lang="ts">
import {
  ToolbarButton,
  ToolbarLink,
  ToolbarRoot,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from 'reka-ui'
</script>

<template>
  <ToolbarRoot>
    <ToolbarButton />
    <ToolbarSeparator />
    <ToolbarLink />
    <ToolbarToggleGroup>
      <ToolbarToggleItem />
    </ToolbarToggleGroup>
  </ToolbarRoot>
</template>
```

## API Reference

### Root

Contains all the toolbar component parts.

**Props**

| Name          | Description                                                                                                                                           | Type                         | Required | Default        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------- | -------------- |
| `as`          | The element or component this component should render as. Can be overwritten by asChild.                                                              | `AsTag \| Component`         | No       | `"div"`        |
| `asChild`     | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.     | `boolean`                    | No       | -              |
| `dir`         | The reading direction of the combobox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode. | `"ltr" \| "rtl"`             | No       | -              |
| `loop`        | When true, keyboard navigation will loop from last tab to first, and vice versa.                                                                      | `boolean`                    | No       | -              |
| `orientation` | The orientation of the toolbar                                                                                                                        | `"vertical" \| "horizontal"` | No       | `"horizontal"` |

### Button

A button item.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |
| `disabled` |                                                                                                                                                   | `boolean`            | No       | -          |

### Link

A link item.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"a"`   |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### ToggleGroup

A set of two-state buttons that can be toggled on or off.

**Props**

| Name           | Description                                                                                                                                               | Type                                   | Required | Default |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | -------- | ------- |
| `as`           | The element or component this component should render as. Can be overwritten by asChild.                                                                  | `AsTag \| Component`                   | No       | `"div"` |
| `asChild`      | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.         | `boolean`                              | No       | -       |
| `defaultValue` | The default active value of the item(s). Use when you do not need to control the state of the item(s).                                                    | `AcceptableValue \| AcceptableValue[]` | No       | -       |
| `dir`          | The reading direction of the combobox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode.     | `"ltr" \| "rtl"`                       | No       | -       |
| `disabled`     | When true, prevents the user from interacting with the toggle group and all its items.                                                                    | `boolean`                              | No       | -       |
| `loop`         | When loop and rovingFocus is true, keyboard navigation will loop from last item to first, and vice versa.                                                 | `boolean`                              | No       | -       |
| `modelValue`   | The controlled value of the active item(s). Use this when you need to control the state of the items. Can be binded with v-model                          | `AcceptableValue \| AcceptableValue[]` | No       | -       |
| `name`         | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                       | `string`                               | No       | -       |
| `orientation`  | The orientation of the component, which determines how focus moves: horizontal for left/right arrows and vertical for up/down arrows.                     | `"vertical" \| "horizontal"`           | No       | -       |
| `required`     | When true, indicates that the user must set the value before the owning form can be submitted.                                                            | `boolean`                              | No       | -       |
| `rovingFocus`  | When false, navigating through the items using arrow keys will be disabled.                                                                               | `boolean`                              | No       | -       |
| `type`         | Determines whether a "single" or "multiple" items can be selected at a time. This prop will overwrite the inferred type from modelValue and defaultValue. | `"single" \| "multiple"`               | No       | -       |

**Events**

| Name                | Description                                                | Type                                              |
| ------------------- | ---------------------------------------------------------- | ------------------------------------------------- |
| `update:modelValue` | Event handler called when the value of the toggle changes. | `[payload: AcceptableValue \| AcceptableValue[]]` |

### ToggleItem

An item in the group.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `disabled` | When true, prevents the user from interacting with the toggle.                                                                                    | `boolean`            | No       | -       |
| `value`    | A string value for the toggle group item. All items within a toggle group should use a unique value.                                              | `AcceptableValue`    | Yes      | -       |

### Separator

Used to visually separate items in the toolbar

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

## Examples

### Use with other primitives

All our primitives which expose a `Trigger` part, such as `Dialog`, `AlertDialog`, `Popover`, `DropdownMenu` can be composed within a toolbar by using the [`asChild` prop](/docs/guides/composition).

Here is an example using our `DropdownMenu` primitive.

```vue line=20-22
<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuRoot,
  DropdownMenuTrigger,
  ToolbarButton,
  ToolbarLink,
  ToolbarRoot,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from 'reka-ui'
</script>

<template>
  <ToolbarRoot>
    <ToolbarButton>Action 1</ToolbarButton>
    <ToolbarSeparator />
    <DropdownMenuRoot>
      <ToolbarButton as-child>
        <DropdownMenuTrigger>Trigger</DropdownMenuTrigger>
      </ToolbarButton>
      <DropdownMenuContent>…</DropdownMenuContent>
    </DropdownMenuRoot>
  </ToolbarRoot>
</template>
```

## Accessibility

Uses [roving tabindex](https://www.w3.org/TR/wai-aria-practices-1.2/examples/radio/radio.html) to manage focus movement among items.

### Keyboard Interactions
