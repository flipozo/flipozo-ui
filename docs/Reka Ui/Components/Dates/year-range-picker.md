---
url: /docs/components/year-range-picker.md
description: Presents a calendar view tailored for selecting year ranges.
---

# Year Range Picker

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
  YearRangePickerCell,
  YearRangePickerCellTrigger,
  YearRangePickerGrid,
  YearRangePickerGridBody,
  YearRangePickerGridRow,
  YearRangePickerHeader,
  YearRangePickerHeading,
  YearRangePickerNext,
  YearRangePickerPrev,
  YearRangePickerRoot,
} from 'reka-ui'
</script>

<template>
  <YearRangePickerRoot>
    <YearRangePickerHeader>
      <YearRangePickerPrev />
      <YearRangePickerHeading />
      <YearRangePickerNext />
    </YearRangePickerHeader>
    <YearRangePickerGrid>
      <YearRangePickerGridBody>
        <YearRangePickerGridRow>
          <YearRangePickerCell>
            <YearRangePickerCellTrigger />
          </YearRangePickerCell>
        </YearRangePickerGridRow>
      </YearRangePickerGridBody>
    </YearRangePickerGrid>
  </YearRangePickerRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a year range picker

**Props**

| Name                       | Description                                                                                                                                       | Type                                      | Required | Default                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | -------------------------------------- |
| `allowNonContiguousRanges` | When combined with isYearUnavailable, determines whether non-contiguous ranges may be selected.                                                   | `boolean`                                 | No       | `false`                                |
| `as`                       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                      | No       | `"div"`                                |
| `asChild`                  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                 | No       | -                                      |
| `calendarLabel`            | The accessible label for the calendar                                                                                                             | `string`                                  | No       | -                                      |
| `defaultPlaceholder`       | The default placeholder date                                                                                                                      | `DateValue`                               | No       | -                                      |
| `defaultValue`             | The default value for the calendar                                                                                                                | `DateRange`                               | No       | `{ start: undefined, end: undefined }` |
| `dir`                      | The reading direction of the calendar when applicable.                                                                                            | `"ltr" \| "rtl"`                          | No       | -                                      |
| `disabled`                 | Whether or not the calendar is disabled                                                                                                           | `boolean`                                 | No       | `false`                                |
| `fixedDate`                | Which part of the range should be fixed                                                                                                           | `"start" \| "end"`                        | No       | -                                      |
| `initialFocus`             | If true, the calendar will focus the selected year on mount                                                                                       | `boolean`                                 | No       | `false`                                |
| `isYearDisabled`           | A function that returns whether or not a year is disabled                                                                                         | `Matcher`                                 | No       | -                                      |
| `isYearUnavailable`        | A function that returns whether or not a year is unavailable                                                                                      | `Matcher`                                 | No       | -                                      |
| `locale`                   | The locale to use for formatting dates                                                                                                            | `string`                                  | No       | -                                      |
| `maximumYears`             | The maximum number of years that can be selected in a range                                                                                       | `number`                                  | No       | -                                      |
| `maxValue`                 | The maximum date that can be selected                                                                                                             | `DateValue`                               | No       | -                                      |
| `minValue`                 | The minimum date that can be selected                                                                                                             | `DateValue`                               | No       | -                                      |
| `modelValue`               | The controlled selected year range of the year range picker. Can be bound as v-model.                                                             | `DateRange \| null`                       | No       | -                                      |
| `nextPage`                 | A function that returns the next page of the calendar.                                                                                            | `((placeholder: DateValue) => DateValue)` | No       | -                                      |
| `placeholder`              | The placeholder date, which is used to determine what year range to display when no date is selected.                                             | `DateValue`                               | No       | -                                      |
| `preventDeselect`          | Whether or not to prevent the user from deselecting a date without selecting another date first                                                   | `boolean`                                 | No       | `false`                                |
| `prevPage`                 | A function that returns the previous page of the calendar.                                                                                        | `((placeholder: DateValue) => DateValue)` | No       | -                                      |
| `readonly`                 | Whether or not the calendar is readonly                                                                                                           | `boolean`                                 | No       | `false`                                |
| `yearsPerPage`             | Number of years to display per page                                                                                                               | `number`                                  | No       | `12`                                   |

**Events**

| Name                 | Description                                                 | Type                |
| -------------------- | ----------------------------------------------------------- | ------------------- |
| `update:modelValue`  | Event handler called whenever the model value changes       | `[date: DateRange]` |
| `update:placeholder` | Event handler called whenever the placeholder value changes | `[date: DateValue]` |
| `update:startValue`  | Event handler called whenever the start value changes       | `[date: DateValue]` |

**Slots**

| Name         | Description                         | Type              |
| ------------ | ----------------------------------- | ----------------- |
| `date`       | The current date of the placeholder | `DateValue`       |
| `grid`       | The grid of years                   | `Grid<DateValue>` |
| `locale`     | The calendar locale                 | `string`          |
| `modelValue` | The current date range              | `DateRange`       |

### Header

Contains the navigation buttons and the heading segments.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Prev Button

Calendar navigation button. It navigates the calendar one page (12 years by default) in the past.

**Props**

| Name       | Description                                                                                                                                       | Type                                      | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                      | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                 | No       | -          |
| `prevPage` | The function to be used for the prev page. Overwrites the prevPage function set on the Root.                                                      | `((placeholder: DateValue) => DateValue)` | No       | -          |

**Slots**

| Name       | Description           | Type      |
| ---------- | --------------------- | --------- |
| `disabled` | Current disable state | `boolean` |

### Next Button

Calendar navigation button. It navigates the calendar one page (12 years by default) in the future.

**Props**

| Name       | Description                                                                                                                                       | Type                                      | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                      | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                 | No       | -          |
| `nextPage` | The function to be used for the next page. Overwrites the nextPage function set on the Root.                                                      | `((placeholder: DateValue) => DateValue)` | No       | -          |

**Slots**

| Name       | Description           | Type      |
| ---------- | --------------------- | --------- |
| `disabled` | Current disable state | `boolean` |

### Heading

Heading for displaying the current year range.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

**Slots**

| Name           | Description                | Type     |
| -------------- | -------------------------- | -------- |
| `headingValue` | Current year range heading | `string` |

### Grid

Container for wrapping the year range picker grid.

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

Container for wrapping the year range picker cells.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"td"`  |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `date`    | The date value for the cell                                                                                                                       | `DateValue`          | Yes      | -       |

### Cell Trigger

Interactable container for displaying the cell years. Clicking it selects the year.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `year`    | The date value provided to the cell trigger                                                                                                       | `DateValue`          | Yes      | -       |

**Slots**

| Name               | Description                        | Type      |
| ------------------ | ---------------------------------- | --------- |
| `yearValue`        | Current year value                 | `string`  |
| `disabled`         | Current disable state              | `boolean` |
| `selected`         | Current selected state             | `boolean` |
| `today`            | Current year is today's year state | `boolean` |
| `unavailable`      | Current unavailable state          | `boolean` |
| `highlighted`      | Current highlighted state          | `boolean` |
| `highlightedStart` | Current highlighted start state    | `boolean` |
| `highlightedEnd`   | Current highlighted end state      | `boolean` |
| `selectionStart`   | Current selection start state      | `boolean` |
| `selectionEnd`     | Current selection end state        | `boolean` |

## Accessibility

### Keyboard Interactions
