---
url: /docs/components/pin-input.md
description: A sequence of one-character alphanumeric inputs.
---

# Pin Input

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { PinInputInput, PinInputRoot } from 'reka-ui'
</script>

<template>
  <PinInputRoot>
    <PinInputInput />
  </PinInputRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a pin. An `input` will also render when used within a `form` to ensure events propagate correctly.

A required PIN can be shorter than the number of inputs. For a fixed-length PIN, use `<PinInputRoot required require-complete>` to require a value in every mounted input before the form can be submitted.

**Props**

| Name              | Description                                                                                                                                           | Type                          | Required | Default         |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | -------- | --------------- |
| `as`              | The element or component this component should render as. Can be overwritten by asChild.                                                              | `AsTag \| Component`          | No       | `"div"`         |
| `asChild`         | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.     | `boolean`                     | No       | -               |
| `defaultValue`    | The default value of the pin inputs when it is initially rendered. Use when you do not need to control its checked state.                             | `PinInputValue<Type>`         | No       | -               |
| `dir`             | The reading direction of the combobox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode. | `"ltr" \| "rtl"`              | No       | -               |
| `disabled`        | When true, prevents the user from interacting with the pin input                                                                                      | `boolean`                     | No       | -               |
| `id`              | Id of the element                                                                                                                                     | `string`                      | No       | -               |
| `mask`            | When true, pin inputs will be treated as password.                                                                                                    | `boolean`                     | No       | -               |
| `modelValue`      | The controlled checked state of the pin input. Can be binded as v-model.                                                                              | `PinInputValue<Type> \| null` | No       | -               |
| `name`            | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                   | `string`                      | No       | -               |
| `otp`             | When true, mobile devices will autodetect the OTP from messages or clipboard, and enable the autocomplete field.                                      | `boolean`                     | No       | -               |
| `placeholder`     | The placeholder character to use for empty pin-inputs.                                                                                                | `string`                      | No       | `""`            |
| `requireComplete` | When true and required, every mounted PIN input must be filled before the form can be submitted. Defaults to false.                                   | `boolean`                     | No       | -               |
| `required`        | When true, indicates that the user must set the value before the owning form can be submitted.                                                        | `boolean`                     | No       | -               |
| `type`            | Input type for the inputs.                                                                                                                            | `Type`                        | No       | `"text" as any` |

**Events**

| Name                | Description                                  | Type                           |
| ------------------- | -------------------------------------------- | ------------------------------ |
| `complete`          |                                              | `[value: PinInputValue<Type>]` |
| `update:modelValue` | Event handler called when the value changes. | `[value: PinInputValue<Type>]` |

**Slots**

| Name         | Description          | Type |
| ------------ | -------------------- | ---- |
| `modelValue` | Current input values | \`\` |

### Input

Input field for Pin Input. You can add as many input as you like.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"input"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |
| `disabled` | When true, prevents the user from interacting with the pin input                                                                                  | `boolean`            | No       | -         |
| `index`    | Position of the value this input binds to.                                                                                                        | `number`             | Yes      | -         |

## Examples

### OTP mode

You can set the pin input to `otp` mode by setting otp to `true`.

```vue{6}
<script setup lang="ts">
import { Label, PinInputInput, PinInputRoot } from 'reka-ui'
</script>

<template>
  <PinInputRoot v-model="value" otp>
    …
  </PinInputRoot>
</template>
```

### Numeric mode

You can set the pin input to only accept `number` type by setting type to `number`.

```vue{6}
<script setup lang="ts">
import { Label, PinInputInput, PinInputRoot } from 'reka-ui'
</script>

<template>
  <PinInputRoot v-model="value" type="number">
    …
  </PinInputRoot>
</template>
```

## Accessibility

### Keyboard Interactions
