---
url: /docs/components/calendar.md
description: 'Displays dates and days of the week, facilitating date-related interactions.'
---

# Calendar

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
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
} from 'reka-ui'
</script>

<template>
  <CalendarRoot>
    <CalendarHeader>
      <CalendarPrev />
      <CalendarHeading />
      <CalendarNext />
    </CalendarHeader>
    <CalendarGrid>
      <CalendarGridHead>
        <CalendarGridRow>
          <CalendarHeadCell />
        </CalendarGridRow>
      </CalendarGridHead>
      <CalendarGridBody>
        <CalendarGridRow>
          <CalendarCell>
            <CalendarCellTrigger />
          </CalendarCell>
        </CalendarGridRow>
      </CalendarGridBody>
    </CalendarGrid>
  </CalendarRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a calendar

**Props**

| Name                            | Description                                                                                                                                           | Type                                      | Required | Default    |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ---------- |
| `as`                            | The element or component this component should render as. Can be overwritten by asChild.                                                              | `AsTag \| Component`                      | No       | `"div"`    |
| `asChild`                       | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.     | `boolean`                                 | No       | -          |
| `calendarLabel`                 | The accessible label for the calendar                                                                                                                 | `string`                                  | No       | -          |
| `defaultPlaceholder`            | The default placeholder date                                                                                                                          | `DateValue`                               | No       | -          |
| `defaultValue`                  | The default value for the calendar                                                                                                                    | `DateValue`                               | No       | -          |
| `dir`                           | The reading direction of the calendar when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode. | `"ltr" \| "rtl"`                          | No       | -          |
| `disabled`                      | Whether the calendar is disabled                                                                                                                      | `boolean`                                 | No       | `false`    |
| `disableDaysOutsideCurrentView` | Whether or not to disable days outside the current view.                                                                                              | `boolean`                                 | No       | `false`    |
| `fixedWeeks`                    | Whether or not to always display 6 weeks in the calendar                                                                                              | `boolean`                                 | No       | `false`    |
| `initialFocus`                  | If true, the calendar will focus the selected day, today, or the first day of the month depending on what is visible when the calendar is mounted     | `boolean`                                 | No       | `false`    |
| `isDateDisabled`                | A function that returns whether or not a date is disabled                                                                                             | `Matcher`                                 | No       | -          |
| `isDateUnavailable`             | A function that returns whether or not a date is unavailable                                                                                          | `Matcher`                                 | No       | -          |
| `locale`                        | The locale to use for formatting dates                                                                                                                | `string`                                  | No       | -          |
| `maxValue`                      | The maximum date that can be selected                                                                                                                 | `DateValue`                               | No       | -          |
| `minValue`                      | The minimum date that can be selected                                                                                                                 | `DateValue`                               | No       | -          |
| `modelValue`                    | The controlled selected date value of the calendar. Can be bound as v-model.                                                                          | `DateValue \| DateValue[] \| null`        | No       | -          |
| `multiple`                      | Whether multiple dates can be selected                                                                                                                | `boolean`                                 | No       | `false`    |
| `nextPage`                      | A function that returns the next page of the calendar. It receives the current placeholder as an argument inside the component.                       | `((placeholder: DateValue) => DateValue)` | No       | -          |
| `numberOfMonths`                | The number of months to display at once                                                                                                               | `number`                                  | No       | `1`        |
| `pagedNavigation`               | This property causes the previous and next buttons to navigate by the number of months displayed at once, rather than one month                       | `boolean`                                 | No       | `false`    |
| `placeholder`                   | The placeholder date, which is used to determine what month to display when no date is selected                                                       | `DateValue`                               | No       | -          |
| `preventDeselect`               | Whether or not to prevent the user from deselecting a date without selecting another date first                                                       | `boolean`                                 | No       | `false`    |
| `prevPage`                      | A function that returns the previous page of the calendar. It receives the current placeholder as an argument inside the component.                   | `((placeholder: DateValue) => DateValue)` | No       | -          |
| `readonly`                      | Whether the calendar is readonly                                                                                                                      | `boolean`                                 | No       | `false`    |
| `weekdayFormat`                 | The format to use for the weekday strings provided via the weekdays slot prop                                                                         | `"narrow" \| "short" \| "long"`           | No       | `"narrow"` |
| `weekStartsOn`                  | The day of the week to start the calendar on                                                                                                          | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6`         | No       | -          |

**Events**

| Name                 | Description                                                 | Type                |
| -------------------- | ----------------------------------------------------------- | ------------------- |
| `update:modelValue`  | Event handler called whenever the model value changes       | `[date: DateValue]` |
| `update:placeholder` | Event handler called whenever the placeholder value changes | `[date: DateValue]` |

**Slots**

| Name           | Description                                              | Type                                    |
| -------------- | -------------------------------------------------------- | --------------------------------------- |
| `date`         | The current date of the placeholder                      | `DateValue`                             |
| `grid`         | The grid of dates                                        | `Grid<DateValue>[]`                     |
| `weekDays`     | The days of the week                                     | `string[]`                              |
| `weekStartsOn` | The start of the week                                    | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6`       |
| `locale`       | The calendar locale                                      | `string`                                |
| `fixedWeeks`   | Whether or not to always display 6 weeks in the calendar | `boolean`                               |
| `modelValue`   | The current date of the calendar                         | `DateValue \| DateValue[] \| undefined` |

### Header

Contains the navigation buttons and the heading segments.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Prev Button

Calendar navigation button. It navigates the calendar one month/year/decade in the past based on the current calendar view.

**Props**

| Name       | Description                                                                                                                                       | Type                                      | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                      | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                 | No       | -          |
| `prevPage` | The function to be used for the prev page. Overwrites the prevPage function set on the CalendarRoot.                                              | `((placeholder: DateValue) => DateValue)` | No       | -          |

**Slots**

| Name       | Description           | Type      |
| ---------- | --------------------- | --------- |
| `disabled` | Current disable state | `boolean` |

### Next Button

Calendar navigation button. It navigates the calendar one month/year/decade in the future based on the current calendar view.

**Props**

| Name       | Description                                                                                                                                       | Type                                      | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                      | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                 | No       | -          |
| `nextPage` | The function to be used for the next page. Overwrites the nextPage function set on the CalendarRoot.                                              | `((placeholder: DateValue) => DateValue)` | No       | -          |

**Slots**

| Name       | Description           | Type      |
| ---------- | --------------------- | --------- |
| `disabled` | Current disable state | `boolean` |

### Heading

Heading for displaying the current month and year

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

**Slots**

| Name           | Description            | Type     |
| -------------- | ---------------------- | -------- |
| `headingValue` | Current month and year | `string` |

### Grid

Container for wrapping the calendar grid.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"table"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |

### Grid Head

Container for wrapping the grid head.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"thead"` |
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

### Head Cell

Container for wrapping the head cell. Used for displaying the week days.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"th"`  |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Cell

Container for wrapping the calendar cells.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"td"`  |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `date`    | The date value for the cell                                                                                                                       | `DateValue`          | Yes      | -       |

### Cell Trigger

Interactable container for displaying the cell dates. Clicking it selects the date.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `day`     | The date value provided to the cell trigger                                                                                                       | `DateValue`          | Yes      | -       |
| `month`   | The month in which the cell is rendered                                                                                                           | `DateValue`          | Yes      | -       |

**Slots**

| Name                 | Description                        | Type      |
| -------------------- | ---------------------------------- | --------- |
| `dayValue`           | Current day                        | `string`  |
| `disabled`           | Current disable state              | `boolean` |
| `selected`           | Current selected state             | `boolean` |
| `today`              | Current today state                | `boolean` |
| `outsideView`        | Current outside view state         | `boolean` |
| `outsideVisibleView` | Current outside visible view state | `boolean` |
| `unavailable`        | Current unavailable state          | `boolean` |

## Examples

### Calendar with Year Incrementation

This example showcases a calendar which allows incrementing the year.

### Calendar with Locale and Calendar System Selection

This example showcases some of the available locales and how the calendar systems are displayed.

### Calendar swipe gesture navigation

This component demonstrates intuitive calendar navigation using touch-based swipe gestures, user-friendly way to browse through months.

### Calendar week numbers

This example showcases usage of the CalendarWeek component used to display the number of the week.

## Accessibility

### Keyboard Interactions
