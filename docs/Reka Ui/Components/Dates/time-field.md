---
url: /docs/components/time-field.md
description: Enables users to input specific times within a designated field.
---

# Time Field

Alpha

## Features

## Preface

The component depends on the [@internationalized/date](https://react-spectrum.adobe.com/internationalized/date/index.html) package, which solves a lot of the problems that come with working with dates and times in JavaScript.

We highly recommend reading through the documentation for the package to get a solid feel for how it works, and you'll need to install it in your project to use the date-related components.

## Installation

Install the date package.

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { TimeFieldInput, TimeFieldRoot } from 'reka-ui'
</script>

<template>
  <TimeFieldRoot>
    <TimeFieldInput />
  </TimeFieldRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a time field

**Props**

| Name                 | Description                                                                                                                                                                                                                 | Type                             | Required | Default |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------- | ------- |
| `as`                 | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                    | `AsTag \| Component`             | No       | `"div"` |
| `asChild`            | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                           | `boolean`                        | No       | -       |
| `defaultPlaceholder` | The default placeholder date                                                                                                                                                                                                | `TimeValue`                      | No       | -       |
| `defaultValue`       | The default value for the calendar                                                                                                                                                                                          | `TimeValue`                      | No       | -       |
| `dir`                | The reading direction of the time field when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode.                                                                     | `"ltr" \| "rtl"`                 | No       | -       |
| `disabled`           | Whether or not the time field is disabled                                                                                                                                                                                   | `boolean`                        | No       | `false` |
| `granularity`        | The granularity to use for formatting times. Defaults to minute if a Time is provided, otherwise defaults to minute. The field will render segments for each part of the date up to and including the specified granularity | `"hour" \| "minute" \| "second"` | No       | -       |
| `hideTimeZone`       | Whether or not to hide the time zone segment of the field                                                                                                                                                                   | `boolean`                        | No       | -       |
| `hourCycle`          | The hour cycle used for formatting times. Defaults to the local preference                                                                                                                                                  | `12 \| 24`                       | No       | -       |
| `id`                 | Id of the element                                                                                                                                                                                                           | `string`                         | No       | -       |
| `locale`             | The locale to use for formatting dates                                                                                                                                                                                      | `string`                         | No       | -       |
| `maxValue`           | The maximum date that can be selected                                                                                                                                                                                       | `TimeValue`                      | No       | -       |
| `minValue`           | The minimum date that can be selected                                                                                                                                                                                       | `TimeValue`                      | No       | -       |
| `modelValue`         | The controlled checked state of the field. Can be bound as v-model.                                                                                                                                                         | `TimeValue \| null`              | No       | -       |
| `name`               | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                                                                                         | `string`                         | No       | -       |
| `placeholder`        | The placeholder date, which is used to determine what time to display when no time is selected. This updates as the user navigates the field                                                                                | `TimeValue`                      | No       | -       |
| `readonly`           | Whether or not the time field is readonly                                                                                                                                                                                   | `boolean`                        | No       | `false` |
| `required`           | When true, indicates that the user must set the value before the owning form can be submitted.                                                                                                                              | `boolean`                        | No       | -       |
| `step`               | The stepping interval for the time fields. Defaults to 1.                                                                                                                                                                   | `DateStep`                       | No       | -       |
| `stepSnapping`       | Whether to enforce snapping the value to the nearest step increment after input. Defaults to false.                                                                                                                         | `boolean`                        | No       | `false` |

**Events**

| Name                 | Description                                                 | Type                |
| -------------------- | ----------------------------------------------------------- | ------------------- |
| `update:modelValue`  | Event handler called whenever the model value changes       | `[date: TimeValue]` |
| `update:placeholder` | Event handler called whenever the placeholder value changes | `[date: TimeValue]` |

**Slots**

| Name         | Description                     | Type                                      |
| ------------ | ------------------------------- | ----------------------------------------- |
| `modelValue` | The current time of the field   | `TimeValue \| undefined`                  |
| `segments`   | The time field segment contents | `{ part: SegmentPart; value: string; }[]` |
| `isInvalid`  | Value if the input is invalid   | `boolean`                                 |

**Methods**

| Name                | Description                                            | Type                        |
| ------------------- | ------------------------------------------------------ | --------------------------- |
| `setFocusedElement` | Helper to set the focused element inside the DateField | `(el: HTMLElement) => void` |

### Input

Contains the time field segments

**Props**

| Name      | Description                                                                                                                                       | Type                                                                                                         | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                                                                                         | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                                                                                    | No       | -       |
| `part`    | The part of the date to render                                                                                                                    | `"day" \| "month" \| "year" \| "hour" \| "minute" \| "second" \| "dayPeriod" \| "literal" \| "timeZoneName"` | Yes      | -       |

## Accessibility

### Keyboard Interactions
