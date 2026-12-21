---
url: /docs/components/stepper.md
description: >-
  A set of steps that are used to indicate progress through a multi-step
  process.
---

# Stepper

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import {
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperRoot,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from 'reka-ui'
</script>

<template>
  <StepperRoot>
    <StepperItem>
      <StepperTrigger />
      <StepperIndicator />

      <StepperTitle />
      <StepperDescription />

      <StepperSeparator />
    </StepperItem>
  </StepperRoot>
</template>
```

## API Reference

### Root

Contains all the stepper component parts.

**Props**

| Name           | Description                                                                                                                                           | Type                                                 | Required | Default        |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | -------- | -------------- |
| `announce`     | Customize the live announcement using the active step's one-based position and total. Set to false to disable the built-in live region.               | `false \| ((step: number, total: number) => string)` | No       | -              |
| `as`           | The element or component this component should render as. Can be overwritten by asChild.                                                              | `AsTag \| Component`                                 | No       | `"div"`        |
| `asChild`      | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.     | `boolean`                                            | No       | -              |
| `defaultValue` | The value of the step that should be active when initially rendered. Use when you do not need to control the state of the steps.                      | `number`                                             | No       | `1`            |
| `dir`          | The reading direction of the combobox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode. | `"ltr" \| "rtl"`                                     | No       | -              |
| `linear`       | Whether or not the steps must be completed in order.                                                                                                  | `boolean`                                            | No       | `true`         |
| `modelValue`   | The controlled value of the step to activate. Can be bound as v-model.                                                                                | `number`                                             | No       | -              |
| `orientation`  | The orientation the steps are laid out. Mainly so arrow navigation is done accordingly (left & right vs. up & down).                                  | `"vertical" \| "horizontal"`                         | No       | `"horizontal"` |

**Events**

| Name                | Description                                 | Type                |
| ------------------- | ------------------------------------------- | ------------------- |
| `update:modelValue` | Event handler called when the value changes | `[payload: number]` |

**Slots**

| Name             | Description                                  | Type                   |
| ---------------- | -------------------------------------------- | ---------------------- |
| `modelValue`     | Current step                                 | `number \| undefined`  |
| `totalSteps`     | Total number of steps                        | `number`               |
| `isNextDisabled` | Whether or not the next step is disabled     | `boolean`              |
| `isPrevDisabled` | Whether or not the previous step is disabled | `boolean`              |
| `isFirstStep`    | Whether or not the first step is active      | `boolean`              |
| `isLastStep`     | Whether or not the last step is active       | `boolean`              |
| `goToStep`       | Go to a specific step                        | `(step: number): void` |
| `nextStep`       | Go to the next step                          | `(): void`             |
| `prevStep`       | Go to the previous step                      | `(): void`             |
| `hasNext`        | Whether or not there is a next step          | `(): boolean`          |
| `hasPrev`        | Whether or not there is a previous step      | `(): boolean`          |

**Methods**

| Name       | Description | Type                     |
| ---------- | ----------- | ------------------------ |
| `goToStep` |             | `(step: number) => void` |
| `nextStep` |             | `() => void`             |
| `prevStep` |             | `() => void`             |
| `hasNext`  |             | `() => boolean`          |
| `hasPrev`  |             | `() => boolean`          |

### Item

The step item component.

**Props**

| Name        | Description                                                                                                                                       | Type                 | Required | Default |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`        | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`   | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `completed` | Shows whether the step is completed.                                                                                                              | `boolean`            | No       | `false` |
| `disabled`  | When true, prevents the user from interacting with the step.                                                                                      | `boolean`            | No       | `false` |
| `step`      | A unique value that associates the stepper item with an index                                                                                     | `number`             | Yes      | -       |

**Slots**

| Name    | Description                           | Type                                    |
| ------- | ------------------------------------- | --------------------------------------- |
| `state` | The current state of the stepper item | `"active" \| "inactive" \| "completed"` |

### Trigger

The trigger that toggles the step.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

### Indicator

The indicator for the step.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |

**Slots**

| Name   | Description  | Type     |
| ------ | ------------ | -------- |
| `step` | Current step | `number` |

### Title

An accessible title to be announced when the stepper trigger is focused.

If you want to hide the title, wrap it inside our Visually Hidden utility like this `<VisuallyHidden asChild>`.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"h4"`  |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Description

An optional accessible description to be announced when the stepper trigger is focused.

If you want to hide the description, wrap it inside our Visually Hidden utility like this `<VisuallyHidden asChild>`. If you want to remove the description entirely, remove this part.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"p"`   |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Separator

A visual divider between steps. It is purely decorative, follows the root's `orientation`, and reflects the state of the item it is placed in.

**Props**

| Name          | Description                                                                                                                                                                          | Type                         | Required | Default |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------- | -------- | ------- |
| `as`          | The element or component this component should render as. Can be overwritten by asChild.                                                                                             | `AsTag \| Component`         | No       | `"div"` |
| `asChild`     | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                    | `boolean`                    | No       | -       |
| `decorative`  | Whether or not the component is purely decorative. When true, accessibility-related attributes are updated so that that the rendered element is removed from the accessibility tree. | `boolean`                    | No       | -       |
| `orientation` | Orientation of the component. Either vertical or horizontal. Defaults to horizontal.                                                                                                 | `"vertical" \| "horizontal"` | No       | -       |

## Examples

### Vertical

You can create vertical steps by using the `orientation` prop.

```vue line=8
<script setup>
import {
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperRoot,
  StepperTitle,
} from 'reka-ui'
</script>

<template>
  <StepperRoot :default-value="1" orientation="vertical">
    <StepperItem>
      <StepperIndicator />
      <StepperTitle />
      <StepperDescription />
    </StepperItem>
    <StepperItem>
      <StepperIndicator />
      <StepperTitle />
      <StepperDescription />
    </StepperItem>
  </StepperRoot>
</template>
```

### With controls

You can add additional controls for the stepper using buttons and access the typed component instance using `useTemplateRef`.

```vue line=8
<script setup lang="ts">
const stepper = useTemplateRef('stepper')
</script>

<template>
  <StepperRoot ref="stepper" :default-value="1">
    <StepperItem>
      <StepperIndicator />
      <StepperTitle />
      <StepperDescription />
    </StepperItem>
    <StepperItem>
      <StepperIndicator />
      <StepperTitle />
      <StepperDescription />
    </StepperItem>
  </StepperRoot>

  <div class="flex gap-2 justify-between mt-4">
    <button :disabled="!stepper?.hasPrev()" @click="stepper?.prevStep()">Prev</button>

    <button :disabled="!stepper?.hasNext()" @click="stepper?.nextStep()">Next</button>
  </div>
</template>
```

## Accessibility

### Trigger name and current step

`StepperTrigger` is named by the item's rendered `StepperTitle` and `StepperDescription`, in that order, through `aria-labelledby`. Only the parts that are rendered are referenced. Pass an `aria-label` or `aria-labelledby` to `StepperTrigger` to name it yourself; the description is then exposed through `aria-describedby`.

The trigger of the current step has `aria-current="step"`. `StepperItem` keeps `aria-current="true"` for styling.

### Step announcements

The live region announces the active step's one-based position among the rendered steps, independently of its `step` value. Use `announce` to translate or replace the message:

```vue
<StepperRoot :announce="(step, total) => `Étape ${step} sur ${total}`">
  <!-- Stepper items -->
</StepperRoot>
```

Set `:announce="false"` when your application provides its own live announcement. No message is announced when the active value does not match a rendered step.

### Keyboard Interactions
