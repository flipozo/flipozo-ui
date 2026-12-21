---
url: /docs/components/number-field.md
description: >-
  A number field allows a user to enter a number and increment or decrement the
  value using stepper buttons.
---

# Number Field

## Features

## Installation

Install the number package.

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import {
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
} from 'reka-ui'
</script>

<template>
  <NumberFieldRoot>
    <NumberFieldDecrement />
    <NumberFieldInput />
    <NumberFieldIncrement />
  </NumberFieldRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a number field. An `input` will also render when used within a `form` to ensure events propagate correctly.

**Props**

| Name                         | Description                                                                                                                                                                                                                                                                           | Type                       | Required | Default |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | -------- | ------- |
| `allowInvalid`               | When true, a typed value is kept as-is even if invalid (out of min/max range or off the step grid); step interactions still clamp and snap. The field does not flag the value as invalid (no aria-invalid/data-invalid), so validating and surfacing the error is up to the consumer. | `boolean`                  | No       | -       |
| `as`                         | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                              | `AsTag \| Component`       | No       | `"div"` |
| `asChild`                    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                     | `boolean`                  | No       | -       |
| `defaultValue`               | The value of the number field when initially rendered. Use when you do not need to control the state of the number field.                                                                                                                                                             | `number`                   | No       | -       |
| `disabled`                   | When true, prevents the user from interacting with the Number Field.                                                                                                                                                                                                                  | `boolean`                  | No       | -       |
| `disableWheelChange`         | When true, prevents the value from changing on wheel scroll.                                                                                                                                                                                                                          | `boolean`                  | No       | -       |
| `focusOnChange`              | When true, the input will be focused when the value changes.                                                                                                                                                                                                                          | `boolean`                  | No       | `true`  |
| `formatOptions`              | Formatting options for the value displayed in the number field. This also affects what characters are allowed to be typed by the user.                                                                                                                                                | `Intl.NumberFormatOptions` | No       | -       |
| `id`                         | Id of the element                                                                                                                                                                                                                                                                     | `string`                   | No       | -       |
| `invertWheelChange`          | When true, inverts the direction of the wheel change.                                                                                                                                                                                                                                 | `boolean`                  | No       | -       |
| `keepValueOnUnparsableInput` | When true, committing text that cannot be parsed as a number (e.g. a lone . or -) keeps the current value and restores its formatted text, instead of clearing the value. Empty or whitespace-only input still clears the value.                                                      | `boolean`                  | No       | -       |
| `locale`                     | The locale to use for formatting and currencies                                                                                                                                                                                                                                       | `string`                   | No       | -       |
| `max`                        | The largest value allowed for the input.                                                                                                                                                                                                                                              | `number`                   | No       | -       |
| `min`                        | The smallest value allowed for the input.                                                                                                                                                                                                                                             | `number`                   | No       | -       |
| `modelValue`                 | The controlled value of the number field. Can be bound as v-model.                                                                                                                                                                                                                    | `number \| null`           | No       | -       |
| `name`                       | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                                                                                                                                                   | `string`                   | No       | -       |
| `readonly`                   | When true, the Number Field is read-only.                                                                                                                                                                                                                                             | `boolean`                  | No       | -       |
| `required`                   | When true, indicates that the user must set the value before the owning form can be submitted.                                                                                                                                                                                        | `boolean`                  | No       | -       |
| `startingValue`              | The value the first increment or decrement sets when the field is empty. It is clamped to min/max but not snapped to step. Defaults to min, or 0 when min is not set.                                                                                                                 | `number`                   | No       | -       |
| `step`                       | The amount that the input value changes with each increment or decrement "tick".                                                                                                                                                                                                      | `number`                   | No       | `1`     |
| `stepSnapping`               | When false, prevents the value from snapping to the nearest increment of the step value                                                                                                                                                                                               | `boolean`                  | No       | `true`  |

**Events**

| Name                | Description                                  | Type            |
| ------------------- | -------------------------------------------- | --------------- |
| `update:modelValue` | Event handler called when the value changes. | `[val: number]` |

**Slots**

| Name         | Description | Type                  |
| ------------ | ----------- | --------------------- |
| `modelValue` |             | `number \| undefined` |
| `textValue`  |             | `string`              |
| `readonly`   |             | `boolean`             |

### Input

Input

The input component that renders the text value based on value and format options.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"input"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |

### Increment

The button that increases the value.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |
| `disabled` |                                                                                                                                                   | `boolean`            | No       | -          |

### Decrement

The button that decreases the value.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |
| `disabled` |                                                                                                                                                   | `boolean`            | No       | -          |

## Example

### Decimal

All options supported by `Intl.NumberFormat` are supported, including configuration of minimum and maximum fraction digits, sign display, grouping separators, etc.

```vue line=3-7
<template>
  <NumberFieldRoot
    :default-value="5"
    :format-options="{
      signDisplay: 'exceptZero',
      minimumFractionDigits: 1,
    }"
  >
    …
  </NumberFieldRoot>
</template>
```

### Percentage

You can set `formatOptions.style` to `percent` to treat the value as a percentage. You need to set the step to 0.01 manually to allow an appropriate step size in this mode.

```vue line=3-7
<template>
  <NumberFieldRoot
    :default-value="0.05"
    :step="0.01"
    :format-options="{
      style: 'percent',
    }"
  >
    …
  </NumberFieldRoot>
</template>
```

### Currency

You can set `formatOptions.style` to `currency` to treat the value as a currency value. The currency option must also be passed to set the currency code (e.g., USD).

If you need to allow the user to change the currency, you should include a separate dropdown next to the number field. The number field itself will not determine the currency from the user input.

```vue line=4-9
<template>
  <NumberFieldRoot
    :default-value="5"
    :format-options="{
      style: 'currency',
      currency: 'EUR',
      currencyDisplay: 'code',
      currencySign: 'accounting',
    }"
  >
    …
  </NumberFieldRoot>
</template>
```

### Starting value

By default, the first increment or decrement on an empty field sets it to `min`, or `0` when `min` is not set. Use `startingValue` to start from a more useful number instead, such as the current price of a stock.

The starting value is clamped to `min` and `max`, but it is not snapped to `step`.

```vue line=3
<template>
  <NumberFieldRoot :starting-value="600"> … </NumberFieldRoot>
</template>
```

### Keeping the value on unparsable input

By default, committing text that cannot be parsed as a number (pressing Enter or leaving the field with a lone `.` or `-`, for example) clears the value and emits `undefined`.

Use `keepValueOnUnparsableInput` to keep the current value instead. The input goes back to the formatted value and `update:modelValue` is not emitted.

```vue line=3
<template>
  <NumberFieldRoot keep-value-on-unparsable-input> … </NumberFieldRoot>
</template>
```

Empty or whitespace-only input still clears the value. Text with no digits left, such as the `$` of a currency field, counts as unparsable and keeps the value, so delete all the text to clear the field.

## Accessibility

Adheres to the [Spinbutton WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton).

### Keyboard Interactions
