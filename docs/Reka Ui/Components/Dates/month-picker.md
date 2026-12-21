---
url: /docs/components/month-picker.md
description: Presents a calendar view tailored for selecting months.
---

# Month Picker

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
import {
  MonthPickerCell,
  MonthPickerCellTrigger,
  MonthPickerGrid,
  MonthPickerGridBody,
  MonthPickerGridRow,
  MonthPickerHeader,
  MonthPickerHeading,
  MonthPickerNext,
  MonthPickerPrev,
  MonthPickerRoot,
} from 'reka-ui'
</script>

<template>
  <MonthPickerRoot>
    <MonthPickerHeader>
      <MonthPickerPrev />
      <MonthPickerHeading />
      <MonthPickerNext />
    </MonthPickerHeader>
    <MonthPickerGrid>
      <MonthPickerGridBody>
        <MonthPickerGridRow>
          <MonthPickerCell>
            <MonthPickerCellTrigger />
          </MonthPickerCell>
        </MonthPickerGridRow>
      </MonthPickerGridBody>
    </MonthPickerGrid>
  </MonthPickerRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a month picker

**Props**

| Name                 | Description                                                                                                                                       | Type                                      | Required | Default |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ------- |
| `as`                 | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                      | No       | `"div"` |
| `asChild`            | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                 | No       | -       |
| `calendarLabel`      | The accessible label for the month picker                                                                                                         | `string`                                  | No       | -       |
| `defaultPlaceholder` | The default placeholder date                                                                                                                      | `DateValue`                               | No       | -       |
| `defaultValue`       | The default value for the month picker                                                                                                            | `DateValue`                               | No       | -       |
| `dir`                | The reading direction of the calendar when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR.                          | `"ltr" \| "rtl"`                          | No       | -       |
| `disabled`           | Whether the month picker is disabled                                                                                                              | `boolean`                                 | No       | `false` |
| `initialFocus`       | If true, the month picker will focus the selected month, today, or the first month of the year on mount                                           | `boolean`                                 | No       | `false` |
| `isMonthDisabled`    | A function that returns whether or not a month is disabled                                                                                        | `Matcher`                                 | No       | -       |
| `isMonthUnavailable` | A function that returns whether or not a month is unavailable                                                                                     | `Matcher`                                 | No       | -       |
| `locale`             | The locale to use for formatting dates                                                                                                            | `string`                                  | No       | -       |
| `maxValue`           | The maximum date that can be selected                                                                                                             | `DateValue`                               | No       | -       |
| `minValue`           | The minimum date that can be selected                                                                                                             | `DateValue`                               | No       | -       |
| `modelValue`         | The controlled selected month value of the month picker. Can be bound as v-model.                                                                 | `DateValue \| DateValue[] \| null`        | No       | -       |
| `multiple`           | Whether multiple months can be selected                                                                                                           | `boolean`                                 | No       | `false` |
| `nextPage`           | A function that returns the next page of the month picker. Receives the current placeholder as an argument.                                       | `((placeholder: DateValue) => DateValue)` | No       | -       |
| `placeholder`        | The placeholder date, which is used to determine what year to display when no date is selected                                                    | `DateValue`                               | No       | -       |
| `preventDeselect`    | Whether or not to prevent the user from deselecting a date without selecting another date first                                                   | `boolean`                                 | No       | `false` |
| `prevPage`           | A function that returns the previous page of the month picker. Receives the current placeholder as an argument.                                   | `((placeholder: DateValue) => DateValue)` | No       | -       |
| `readonly`           | Whether the month picker is readonly                                                                                                              | `boolean`                                 | No       | `false` |

**Events**

| Name                 | Description                                                 | Type                               |
| -------------------- | ----------------------------------------------------------- | ---------------------------------- |
| `update:modelValue`  | Event handler called whenever the model value changes       | `[date: DateValue \| DateValue[]]` |
| `update:placeholder` | Event handler called whenever the placeholder value changes | `[date: DateValue]`                |

**Slots**

| Name         | Description                         | Type                                    |
| ------------ | ----------------------------------- | --------------------------------------- |
| `date`       | The current date of the placeholder | `DateValue`                             |
| `grid`       | The grid of months                  | `Grid<DateValue>`                       |
| `locale`     | The month picker locale             | `string`                                |
| `modelValue` | The current selected value          | `DateValue \| DateValue[] \| undefined` |

### Header

Contains the navigation buttons and the heading segments.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Prev Button

Calendar navigation button. It navigates the calendar one year in the past.

**Props**

| Name       | Description                                                                                                                                       | Type                                      | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                      | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                 | No       | -          |
| `prevPage` | The function to be used for the prev page. Overwrites the prevPage function set on the MonthPickerRoot.                                           | `((placeholder: DateValue) => DateValue)` | No       | -          |

**Slots**

| Name       | Description           | Type      |
| ---------- | --------------------- | --------- |
| `disabled` | Current disable state | `boolean` |

### Next Button

Calendar navigation button. It navigates the calendar one year in the future.

**Props**

| Name       | Description                                                                                                                                       | Type                                      | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                      | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                 | No       | -          |
| `nextPage` | The function to be used for the next page. Overwrites the nextPage function set on the MonthPickerRoot.                                           | `((placeholder: DateValue) => DateValue)` | No       | -          |

**Slots**

| Name       | Description           | Type      |
| ---------- | --------------------- | --------- |
| `disabled` | Current disable state | `boolean` |

### Heading

Heading for displaying the current year.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

**Slots**

| Name           | Description          | Type     |
| -------------- | -------------------- | -------- |
| `headingValue` | Current year heading | `string` |

### Grid

Container for wrapping the month picker grid.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"table"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |

### Grid Body

Container for wrapping the grid body.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"tbody"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |

### Grid Row

Container for wrapping the grid row.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"tr"`  |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Cell

Container for wrapping the month picker cells.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"td"`  |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `date`    | The date value for the cell                                                                                                                       | `DateValue`          | Yes      | -       |

### Cell Trigger

Interactable container for displaying the cell months. Clicking it selects the month.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `month`   | The date value provided to the cell trigger                                                                                                       | `DateValue`          | Yes      | -       |

**Slots**

| Name          | Description                       | Type      |
| ------------- | --------------------------------- | --------- |
| `monthValue`  | Current month value (short name)  | `string`  |
| `disabled`    | Current disable state             | `boolean` |
| `selected`    | Current selected state            | `boolean` |
| `today`       | Current month/year is today state | `boolean` |
| `unavailable` | Current unavailable state         | `boolean` |

## Accessibility

### Keyboard Interactions
