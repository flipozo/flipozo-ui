---
url: /docs/components/editable.md
description: >-
  Displays an input field used for editing a single line of text, rendering as
  static text on load.
---

# Editable

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import {
  EditableArea,
  EditableCancelTrigger,
  EditableEditTrigger,
  EditableInput,
  EditablePreview,
  EditableRoot,
  EditableSubmitTrigger,
} from 'reka-ui'
</script>

<template>
  <EditableRoot>
    <EditableArea>
      <EditablePreview />
      <EditableInput />
    </EditableArea>
    <EditableEditTrigger />
    <EditableSubmitTrigger />
    <EditableCancelTrigger />
  </EditableRoot>
</template>
```

## API Reference

### Root

Contains all the parts of an editable component.

**Props**

| Name                | Description                                                                                                                                           | Type                                           | Required | Default           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | -------- | ----------------- |
| `activationMode`    | The activation event of the editable field                                                                                                            | `"dblclick" \| "focus" \| "none"`              | No       | `"focus"`         |
| `as`                | The element or component this component should render as. Can be overwritten by asChild.                                                              | `AsTag \| Component`                           | No       | `"div"`           |
| `asChild`           | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.     | `boolean`                                      | No       | -                 |
| `autoResize`        | Whether the editable field should auto resize                                                                                                         | `boolean`                                      | No       | `false`           |
| `defaultValue`      | The default value of the editable field                                                                                                               | `string`                                       | No       | -                 |
| `dir`               | The reading direction of the calendar when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode. | `"ltr" \| "rtl"`                               | No       | -                 |
| `disabled`          | Whether the editable field is disabled                                                                                                                | `boolean`                                      | No       | `false`           |
| `id`                | The id of the field                                                                                                                                   | `string`                                       | No       | -                 |
| `maxLength`         | The maximum number of characters allowed                                                                                                              | `number`                                       | No       | -                 |
| `modelValue`        | The value of the editable field                                                                                                                       | `string \| null`                               | No       | -                 |
| `name`              | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                   | `string`                                       | No       | -                 |
| `placeholder`       | The placeholder for the editable field                                                                                                                | `string \| { edit: string; preview: string; }` | No       | `"Enter text..."` |
| `readonly`          | Whether the editable field is read-only                                                                                                               | `boolean`                                      | No       | -                 |
| `required`          | When true, indicates that the user must set the value before the owning form can be submitted.                                                        | `boolean`                                      | No       | `false`           |
| `selectOnFocus`     | Whether to select the text in the input when it is focused.                                                                                           | `boolean`                                      | No       | `false`           |
| `startWithEditMode` | Whether to start with the edit mode active                                                                                                            | `boolean`                                      | No       | -                 |
| `submitMode`        | The submit event of the editable field                                                                                                                | `"blur" \| "none" \| "enter" \| "both"`        | No       | `"blur"`          |

**Events**

| Name                | Description                                                | Type                                      |
| ------------------- | ---------------------------------------------------------- | ----------------------------------------- |
| `submit`            | Event handler called when a value is submitted             | `[value: string \| null]`                 |
| `update:modelValue` | Event handler called whenever the model value changes      | `[value: string]`                         |
| `update:state`      | Event handler called when the editable field changes state | `[state: "cancel" \| "submit" \| "edit"]` |

**Slots**

| Name         | Description                                  | Type                          |
| ------------ | -------------------------------------------- | ----------------------------- |
| `isEditing`  | Whether the editable field is in edit mode   | `boolean`                     |
| `modelValue` | The value of the editable field              | `string \| null \| undefined` |
| `isEmpty`    | Whether the editable field is empty          | `boolean`                     |
| `submit`     | Function to submit the value of the editable | `(): void`                    |
| `cancel`     | Function to cancel the value of the editable | `(): void`                    |
| `edit`       | Function to set the editable in edit mode    | `(): void`                    |

**Methods**

| Name     | Description                                  | Type         |
| -------- | -------------------------------------------- | ------------ |
| `submit` | Function to submit the value of the editable | `() => void` |
| `cancel` | Function to cancel the value of the editable | `() => void` |
| `edit`   | Function to set the editable in edit mode    | `() => void` |

### Area

Contains the text parts of an editable component.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Input

Contains the input of an editable component.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"input"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |

### Preview

Contains the preview of the editable component.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |

### Edit Trigger

Contains the edit trigger of the editable component.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

### Submit Trigger

Contains the submit trigger of the editable component.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

### Cancel Trigger

Contains the cancel trigger of the editable component.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

## Examples

### Change only on submit

By default the component will submit when `blur` event triggers. We can modify the `submit-mode` prop to alter this behavior.
In this case, we want to submit only when user click on `EditableSubmitTrigger`, so we change the submit mode to `none`.

```vue line=2,8
<template>
  <EditableRoot submit-mode="none">
    <EditableArea>
      <EditablePreview />
      <EditableInput />
    </EditableArea>
    <EditableEditTrigger />
    <EditableSubmitTrigger />
    <EditableCancelTrigger />
  </EditableRoot>
</template>
```

## Accessibility

### Labelling

`EditableInput` is named `editable input` by default. Give it a real name with a `<label>` that points at the `id` of `EditableRoot`, or with `aria-label` or `aria-labelledby` on `EditableInput`. Any of them replaces the default.

```vue
<template>
  <label for="project-title">Project title</label>
  <EditableRoot id="project-title">
    <EditableArea>
      <EditablePreview />
      <EditableInput />
    </EditableArea>
  </EditableRoot>
</template>
```

A disabled field does not enter edit mode, and its preview leaves the tab order.

### Keyboard Interactions
