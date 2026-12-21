---
url: /docs/components/progress.md
description: >-
  Displays an indicator showing the completion progress of a task, typically
  displayed as a progress bar.
---

# Progress

## Features

## Installation

Install the component from your command line.

### Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { ProgressIndicator, ProgressRoot } from 'reka-ui'
</script>

<template>
  <ProgressRoot>
    <ProgressIndicator />
  </ProgressRoot>
</template>
```

## Accessibility

Adheres to the [`progressbar` role requirements](https://www.w3.org/WAI/ARIA/apg/patterns/meter).

## API Reference

### Root

Contains all of the progress parts.

**Props**

| Name            | Description                                                                                                                                                                  | Type                                               | Required | Default                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | -------- | ------------------------------------------------------------------------------- |
| `as`            | The element or component this component should render as. Can be overwritten by asChild.                                                                                     | `AsTag \| Component`                               | No       | `"div"`                                                                         |
| `asChild`       | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                            | `boolean`                                          | No       | -                                                                               |
| `getValueLabel` | A function to get the accessible label text in a human-readable format. If not provided, the value label will be read as the numeric value as a percentage of the max value. | `((value: number \| null, max: number) => string)` | No       | `isNumber(value) ? `${Math.round((value / max) \* DEFAULT\_MAX)}%` : undefined` |
| `getValueText`  | A function to get the accessible value text representing the current value in a human-readable format.                                                                       | `((value: number \| null, max: number) => string)` | No       | -                                                                               |
| `max`           | The maximum progress value.                                                                                                                                                  | `number`                                           | No       | `DEFAULT_MAX`                                                                   |
| `modelValue`    | The progress value. Can be bind as v-model.                                                                                                                                  | `number \| null`                                   | No       | -                                                                               |

**Events**

| Name                | Description                                                                                                              | Type                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| `update:max`        | Event handler called when the max value changes                                                                          | `[value: number]`         |
| `update:modelValue` | Called when the progress value changes. The listener receives a number, or null or undefined for indeterminate progress. | `[value: number \| null]` |

**Slots**

| Name         | Description          | Type                          |
| ------------ | -------------------- | ----------------------------- |
| `modelValue` | Current input values | `number \| null \| undefined` |

### Indicator

Used to show the progress visually. It also makes progress accessible to assistive technologies.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
