---
url: /docs/components/tabs.md
description: >-
  A set of layered sections of content—known as tab panels—that are displayed
  one at a time.
---

# Tabs

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { TabsContent, TabsIndicator, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
</script>

<template>
  <TabsRoot>
    <TabsList>
      <TabsIndicator />
      <TabsTrigger />
    </TabsList>
    <TabsContent />
  </TabsRoot>
</template>
```

## API Reference

### Root

Contains all the tabs component parts.

**Props**

| Name             | Description                                                                                                                                           | Type                         | Required | Default        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------- | -------------- |
| `activationMode` | Whether a tab is activated automatically (on focus) or manually (on click).                                                                           | `"automatic" \| "manual"`    | No       | `"automatic"`  |
| `as`             | The element or component this component should render as. Can be overwritten by asChild.                                                              | `AsTag \| Component`         | No       | `"div"`        |
| `asChild`        | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.     | `boolean`                    | No       | -              |
| `defaultValue`   | The value of the tab that should be active when initially rendered. Use when you do not need to control the state of the tabs                         | `T`                          | No       | -              |
| `dir`            | The reading direction of the combobox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode. | `"ltr" \| "rtl"`             | No       | -              |
| `modelValue`     | The controlled value of the tab to activate. Can be bind as v-model.                                                                                  | `T`                          | No       | -              |
| `orientation`    | The orientation the tabs are laid out. Mainly so arrow navigation is done accordingly (left & right vs. up & down)                                    | `"vertical" \| "horizontal"` | No       | `"horizontal"` |
| `unmountOnHide`  | When true, the element will be unmounted on closed state.                                                                                             | `boolean`                    | No       | `true`         |

**Events**

| Name                | Description                                 | Type           |
| ------------------- | ------------------------------------------- | -------------- |
| `update:modelValue` | Event handler called when the value changes | `[payload: T]` |

**Slots**

| Name         | Description          | Type |
| ------------ | -------------------- | ---- |
| `modelValue` | Current input values | `T`  |

### List

Contains the triggers that are aligned along the edge of the active content.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `loop`    | When true, keyboard navigation will loop from last tab to first, and vice versa.                                                                  | `boolean`            | No       | `true`  |

### Trigger

The button that activates its associated content.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |
| `disabled` | When true, prevents the user from interacting with the tab.                                                                                       | `boolean`            | No       | `false`    |
| `value`    | A unique value that associates the trigger with a content.                                                                                        | `string \| number`   | Yes      | -          |

### Indicator

The indicator that highlights the current active tab.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

**Methods**

| Name                   | Description | Type         |
| ---------------------- | ----------- | ------------ |
| `updateIndicatorStyle` |             | `() => void` |

### Content

Contains the content associated with each trigger.

**Props**

| Name         | Description                                                                                                                                       | Type                 | Required | Default |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`         | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `forceMount` | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                               | `boolean`            | No       | -       |
| `value`      | A unique value that associates the content with a trigger.                                                                                        | `string \| number`   | Yes      | -       |

## Examples

### Vertical

You can create vertical tabs by using the `orientation` prop.

```vue line=8
<script setup>
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
</script>

<template>
  <TabsRoot default-value="tab1" orientation="vertical">
    <TabsList aria-label="tabs example">
      <TabsTrigger value="tab1"> One </TabsTrigger>
      <TabsTrigger value="tab2"> Two </TabsTrigger>
      <TabsTrigger value="tab3"> Three </TabsTrigger>
    </TabsList>
    <TabsContent value="tab1"> Tab one content </TabsContent>
    <TabsContent value="tab2"> Tab two content </TabsContent>
    <TabsContent value="tab3"> Tab three content </TabsContent>
  </TabsRoot>
</template>
```

## Accessibility

Adheres to the [Tabs WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabpanel).

### Keyboard Interactions
