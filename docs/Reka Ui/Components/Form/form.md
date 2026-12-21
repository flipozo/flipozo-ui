---
url: /docs/components/form.md
description: >-
  Extends the native form element with server error display and submit-time
  validation gating.
---

# Form

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together. See the [Field](/docs/components/field) docs for `FieldRoot` and its parts.

```vue
<script setup>
import { FieldControl, FieldError, FieldLabel, FieldRoot, FormRoot } from 'reka-ui'
</script>

<template>
  <FormRoot :errors="serverErrors" @form-submit="onFormSubmit">
    <FieldRoot name="email" required>
      <FieldLabel>Email</FieldLabel>
      <FieldControl type="email" />
      <FieldError />
    </FieldRoot>
  </FormRoot>
</template>
```

## API Reference

### Root

Extends the native `form` element. Provides context that every descendant `FieldRoot` optionally reads for server errors, submit-time validation, and reset handling. Renders with `novalidate`, so the browser's own validation popups don't pre-empt Field errors.

Exposes a `validate(name?)` method through a template ref, which validates every field (or only the named one) and returns whether they're valid.

**Props**

| Name             | Description                                                                                                                                                                                                                                    | Type                                   | Required | Default      |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | -------- | ------------ |
| `as`             | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                       | `AsTag \| Component`                   | No       | `"form"`     |
| `asChild`        | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                              | `boolean`                              | No       | -            |
| `errors`         | A map of field name to server-side error message(s). Displayed by the matching FieldRoot's FieldError until the user edits that field, or a new value for that key is provided.                                                                | `Record<string, string \| string[]>`   | No       | -            |
| `validationMode` | When fields validate. The validationMode of a FieldRoot takes precedence over this. onSubmit: when the form is submitted, then on every change after that. onBlur: when a control loses focus. onChange: on every change to a control's value. | `"onBlur" \| "onChange" \| "onSubmit"` | No       | `"onSubmit"` |

**Events**

| Name         | Description                                                                                                                                                                                                                                                                                       | Type                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `formSubmit` | Emitted after submit with the values of every named field. Listening to it prevents the native submission.                                                                                                                                                                                        | `[values: Record<string, unknown>, event: SubmitEvent]` |
| `submit`     | Emitted with the native submit event once every field has validated successfully. When any field is invalid, the native submission is prevented and this isn't emitted. Otherwise the form submits natively (e.g. to its action) unless you call event.preventDefault(), or listen to formSubmit. | `[event: SubmitEvent]`                                  |

**Methods**

| Name       | Description                                                                                      | Type                                           |
| ---------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `validate` | Validates every field, or only the field with the given name. Returns whether they're all valid. | `(fieldName?: string \| undefined) => boolean` |

## Examples

### Server-side errors

Pass an `errors` map keyed by field `name`. The matching `FieldRoot`'s `FieldError` displays it until the user edits that field, or a new value for that key is provided. When errors arrive in response to a submit, focus moves to the first field they invalidate.

```vue line=12
<script setup>
import { FieldControl, FieldError, FieldLabel, FieldRoot, FormRoot } from 'reka-ui'
import { ref } from 'vue'

const serverErrors = ref({})

async function onFormSubmit(values) {
  const result = await api.createAccount(values)
  if (result.error) serverErrors.value = { email: result.error }
}
</script>

<template>
  <FormRoot :errors="serverErrors" @form-submit="onFormSubmit">
    <FieldRoot name="email">
      <FieldLabel>Email</FieldLabel>
      <FieldControl type="email" />
      <FieldError v-slot="{ errors }">
        {{ errors[0] }}
      </FieldError>
    </FieldRoot>
  </FormRoot>
</template>
```

### Submit gating

On submit, `FormRoot` runs every field's validation. If any field is invalid, it prevents the native submission and focuses the first invalid field's control, in document order. Otherwise it emits `submit` with the native event, then:

- With a `formSubmit` listener, it prevents the native submission and emits `formSubmit` with the value of every named field.
- Without one, the form submits natively (for example to its `action`), unless you call `event.preventDefault()` in your `submit` handler.

Only synchronous results gate the submission. An async `validate` runs, and shows its errors once it resolves, but doesn't hold the submission back in `onSubmit` mode.

```vue line=2
<template>
  <FormRoot @form-submit="onFormSubmit">
    <FieldRoot name="email" required>
      <FieldLabel>Email</FieldLabel>
      <FieldControl type="email" />
      <FieldError match="valueMissing"> Email is required </FieldError>
    </FieldRoot>
  </FormRoot>
</template>
```

### Validation timing

Set `validation-mode` on `FormRoot` to change when every field inside it validates. A `FieldRoot`'s own `validation-mode` takes precedence.

```vue line=2
<template>
  <FormRoot validation-mode="onBlur">
    <!-- ... -->
  </FormRoot>
</template>
```

## Accessibility

Renders a native `form` element. Focus moves to the first invalid field's control when a submit is blocked, so keyboard and screen-reader users land directly on the field that needs attention.
