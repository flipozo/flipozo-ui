---
url: /docs/components/switch.md
description: A control that allows the user to toggle between checked and not checked.
---

# Switch

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import { SwitchRoot, SwitchThumb } from 'reka-ui'
</script>

<template>
  <SwitchRoot>
    <SwitchThumb />
  </SwitchRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a switch. An `input` will also render when used within a `form` to ensure events propagate correctly.

**Props**

| Name           | Description                                                                                                                                       | Type                                       | Required | Default                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | -------- | --------------------------------------- |
| `as`           | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component`                       | No       | `"button"`                              |
| `asChild`      | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`                                  | No       | -                                       |
| `defaultValue` | The state of the switch when it is initially rendered. Use when you do not need to control its state.                                             | `NoInfer<TrueValue \| FalseValue>`         | No       | -                                       |
| `disabled`     | When true, prevents the user from interacting with the switch.                                                                                    | `boolean`                                  | No       | -                                       |
| `falseValue`   | The value used when the switch is off. Defaults to false.                                                                                         | `FalseValue`                               | No       | `(() => false) as unknown as undefined` |
| `id`           |                                                                                                                                                   | `string`                                   | No       | -                                       |
| `modelValue`   | The controlled state of the switch. Can be bind as v-model.                                                                                       | `null \| NoInfer<TrueValue \| FalseValue>` | No       | -                                       |
| `name`         | The name of the field. Submitted with its owning form as part of a name/value pair.                                                               | `string`                                   | No       | -                                       |
| `required`     | When true, indicates that the user must set the value before the owning form can be submitted.                                                    | `boolean`                                  | No       | -                                       |
| `trueValue`    | The value used when the switch is on. Defaults to true.                                                                                           | `TrueValue`                                | No       | `(() => true) as unknown as undefined`  |
| `value`        | The value given as data when submitted with a name.                                                                                               | `string`                                   | No       | `"on"`                                  |

**Events**

| Name                | Description                                                | Type                                 |
| ------------------- | ---------------------------------------------------------- | ------------------------------------ |
| `update:modelValue` | Event handler called when the value of the switch changes. | `[payload: TrueValue \| FalseValue]` |

**Slots**

| Name         | Description                   | Type                      |
| ------------ | ----------------------------- | ------------------------- |
| `modelValue` | Current value                 | `TrueValue \| FalseValue` |
| `checked`    | Whether the switch is checked | `boolean`                 |

### Thumb

The thumb that is used to visually indicate whether the switch is on or off.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |

## Examples

### Custom Values

Use the `trueValue` and `falseValue` props to specify custom values for the on and off states instead of the default `true`/`false`.

```vue line=4-5,9-10
<script setup>
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { ref } from 'vue'

// With string values
const status = ref('inactive')

// With number values
const enabled = ref(0)
</script>

<template>
  <!-- String values -->
  <SwitchRoot v-model="status" true-value="active" false-value="inactive">
    <SwitchThumb />
  </SwitchRoot>
  <span>Status: {{ status }}</span>
  <!-- "active" or "inactive" -->

  <!-- Number values -->
  <SwitchRoot v-model="enabled" :true-value="1" :false-value="0">
    <SwitchThumb />
  </SwitchRoot>
  <span>Enabled: {{ enabled }}</span>
  <!-- 1 or 0 -->
</template>
```

## Accessibility

Adheres to the [`switch` role requirements](https://www.w3.org/WAI/ARIA/apg/patterns/switch).

### Keyboard Interactions
