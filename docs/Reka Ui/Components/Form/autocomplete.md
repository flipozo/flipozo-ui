---
url: /docs/components/autocomplete.md
description: >-
  An input with suggestions that allows free-form text entry. Unlike Combobox,
  the value is the input text itself rather than a selected item.
---

# Autocomplete

Alpha

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup lang="ts">
import {
  AutocompleteAnchor,
  AutocompleteArrow,
  AutocompleteCancel,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompletePortal,
  AutocompleteRoot,
  AutocompleteSeparator,
  AutocompleteTrigger,
  AutocompleteViewport,
} from 'reka-ui'
</script>

<template>
  <AutocompleteRoot>
    <AutocompleteAnchor>
      <AutocompleteInput />
      <AutocompleteTrigger />
      <AutocompleteCancel />
    </AutocompleteAnchor>

    <AutocompletePortal>
      <AutocompleteContent>
        <AutocompleteViewport>
          <AutocompleteEmpty />

          <AutocompleteItem />

          <AutocompleteSeparator />

          <AutocompleteGroup>
            <AutocompleteLabel />
            <AutocompleteItem />
          </AutocompleteGroup>
        </AutocompleteViewport>

        <AutocompleteArrow />
      </AutocompleteContent>
    </AutocompletePortal>
  </AutocompleteRoot>
</template>
```

## Autocomplete vs. Combobox

The Autocomplete component is similar to the [Combobox](/docs/components/combobox) but with a key difference:

|                    | Autocomplete                               | Combobox                              |
| ------------------ | ------------------------------------------ | ------------------------------------- |
| **`modelValue`**   | The input text (`string`)                  | The selected item (`AcceptableValue`) |
| **Free-form text** | Yes — any text is valid                    | No — must select from the list        |
| **`multiple`**     | Not supported                              | Supported                             |
| **Input on blur**  | Retains typed text by default              | Resets to selected value by default   |
| **Item selection** | Fills the input with the item's text value | Sets `modelValue` to the item's value |

Use **Autocomplete** when the user should be able to type anything with optional suggestions. Use **Combobox** when the user must pick from a predefined set of options.

## API Reference

### Root

Contains all the parts of an Autocomplete.

**Props**

| Name                    | Description                                                                                                                                       | Type                 | Required | Default |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`                    | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`               | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `defaultOpen`           | The open state of the autocomplete when it is initially rendered. Use when you do not need to control its open state.                             | `boolean`            | No       | -       |
| `defaultValue`          | The value of the autocomplete when initially rendered. Use when you do not need to control the state.                                             | `string`             | No       | -       |
| `dir`                   | The reading direction of the autocomplete when applicable.                                                                                        | `"ltr" \| "rtl"`     | No       | -       |
| `disabled`              | When true, prevents the user from interacting with autocomplete                                                                                   | `boolean`            | No       | -       |
| `highlightOnHover`      | When true, hover over item will trigger highlight                                                                                                 | `boolean`            | No       | `true`  |
| `ignoreFilter`          | When true, disable the default filters                                                                                                            | `boolean`            | No       | -       |
| `loop`                  | When true, keyboard navigation will loop from last item to first, and vice versa.                                                                 | `boolean`            | No       | -       |
| `modelValue`            | The controlled value of the Autocomplete (the input text). Can be bound with v-model.                                                             | `string`             | No       | -       |
| `name`                  | The name of the field. Submitted with its owning form as part of a name/value pair.                                                               | `string`             | No       | -       |
| `open`                  | The controlled open state of the Autocomplete. Can be bound with v-model:open.                                                                    | `boolean`            | No       | -       |
| `openOnClick`           | Whether to open the autocomplete when the input is clicked                                                                                        | `boolean`            | No       | `false` |
| `openOnFocus`           | Whether to open the autocomplete when the input is focused                                                                                        | `boolean`            | No       | `false` |
| `required`              | When true, indicates that the user must set the value before the owning form can be submitted.                                                    | `boolean`            | No       | -       |
| `resetSearchTermOnBlur` | Whether to reset the searchTerm when the Autocomplete input blurred                                                                               | `boolean`            | No       | `false` |

**Events**

| Name                | Description                                                           | Type                                              |
| ------------------- | --------------------------------------------------------------------- | ------------------------------------------------- |
| `highlight`         | Event handler when highlighted element changes.                       | `[payload: { ref: HTMLElement; value: string; }]` |
| `update:modelValue` | Event handler called when the value changes.                          | `[value: string]`                                 |
| `update:open`       | Event handler called when the open state of the autocomplete changes. | `[value: boolean]`                                |

**Slots**

| Name         | Description          | Type      |
| ------------ | -------------------- | --------- |
| `open`       | Current open state   | `boolean` |
| `modelValue` | Current active value | `string`  |

### Anchor

Used as an anchor if you set `AutocompleteContent`'s position to `popper`.

**Props**

| Name        | Description                                                                                                                                       | Type                 | Required | Default |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`        | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`   | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `reference` | The reference (or anchor) element that is being referred to for positioning. If not provided will use the current component as anchor.            | `ReferenceElement`   | No       | -       |

### Input

The input component to search through the autocomplete items. Typing updates the `modelValue` directly.

**Props**

| Name         | Description                                                                                                                                       | Type                 | Required | Default   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`         | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"input"` |
| `asChild`    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |
| `autoFocus`  | Focus on element when mounted.                                                                                                                    | `boolean`            | No       | -         |
| `disabled`   | When true, prevents the user from interacting with item                                                                                           | `boolean`            | No       | -         |
| `modelValue` | The controlled value of the filter. Can be binded with v-model.                                                                                   | `string`             | No       | -         |

**Events**

| Name                | Description                                  | Type       |
| ------------------- | -------------------------------------------- | ---------- |
| `update:modelValue` | Event handler called when the value changes. | `[string]` |

### Trigger

The button that toggles the Autocomplete Content.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |
| `disabled` | When true, prevents the user from interacting with item                                                                                           | `boolean`            | No       | -          |

### Cancel

The button that clears the input text and resets the value.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

### Empty

Shown when none of the items match the query. Renders as a disabled option that cannot be selected or highlighted.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Portal

When used, portals the content part into the `body`.

You need to set `position="popper"` for `AutocompleteContent` to make sure the position was automatically computed similar to `Popover` or `DropdownMenu`.

**Props**

| Name         | Description                                                                                                                | Type                    | Required | Default |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------- | -------- | ------- |
| `defer`      | Defer the resolving of a Teleport target until other parts of the application have mounted (requires Vue 3.5.0+) reference | `boolean`               | No       | -       |
| `disabled`   | Disable teleport and render the component inline reference                                                                 | `boolean`               | No       | -       |
| `forceMount` | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.        | `boolean`               | No       | -       |
| `to`         | Vue native teleport component prop :to reference                                                                           | `string \| HTMLElement` | No       | -       |

### Content

The component that pops out when the autocomplete is open.

**Props**

| Name                          | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Type                                                                        | Required | Default |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------- | ------- |
| `align`                       | The preferred alignment against the trigger. May change when collisions occur.                                                                                                                                                                                                                                                                                                                                                                                               | `"start" \| "center" \| "end"`                                              | No       | -       |
| `alignFlip`                   | Flip alignment when colliding with boundary. May only occur when prioritizePosition is true.                                                                                                                                                                                                                                                                                                                                                                                 | `boolean`                                                                   | No       | -       |
| `alignOffset`                 | An offset in pixels from the start or end alignment options.                                                                                                                                                                                                                                                                                                                                                                                                                 | `number`                                                                    | No       | -       |
| `arrowPadding`                | The padding between the arrow and the edges of the content. If your content has border-radius, this will prevent it from overflowing the corners.                                                                                                                                                                                                                                                                                                                            | `number`                                                                    | No       | -       |
| `as`                          | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                                                                                                                                                                     | `AsTag \| Component`                                                        | No       | `"div"` |
| `asChild`                     | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `avoidCollisions`             | When true, overrides the side and align preferences to prevent collisions with boundary edges.                                                                                                                                                                                                                                                                                                                                                                               | `boolean`                                                                   | No       | -       |
| `bodyLock`                    | The document.body will be lock, and scrolling will be disabled.                                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -       |
| `collisionBoundary`           | The element used as the collision boundary. By default this is the viewport, though you can provide additional element(s) to be included in this check.                                                                                                                                                                                                                                                                                                                      | `Element \| (Element \| null)[] \| null`                                    | No       | -       |
| `collisionPadding`            | The distance in pixels from the boundary edges where collision detection should occur. Accepts a number (same for all sides), or a partial padding object, for example: { top: 20, left: 20 }.                                                                                                                                                                                                                                                                               | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No       | -       |
| `dir`                         | The reading direction of the popper content when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode.                                                                                                                                                                                                                                                                                                                  | `"ltr" \| "rtl"`                                                            | No       | -       |
| `disableOutsidePointerEvents` | When true, hover/focus/click interactions will be disabled on elements outside the DismissableLayer. Users will need to click twice on outside elements to interact with them: once to close the DismissableLayer, and again to trigger the element.                                                                                                                                                                                                                         | `boolean`                                                                   | No       | -       |
| `disableUpdateOnLayoutShift`  | Whether to disable the update position for the content when the layout shifted.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -       |
| `fallbackAxisSideDirection`   | Whether to also try the perpendicular sides when neither the preferred side nor its opposite fits within the boundary, and which of them to try first. For side="left" or "right", start tries top then bottom and end tries bottom then top. For side="top" or "bottom", start tries left then right and end tries right then left (mirrored in RTL). none keeps the content on the axis of the preferred side. Only applies when avoidCollisions and sideFlip are enabled. | `"start" \| "end" \| "none"`                                                | No       | -       |
| `forceMount`                  | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                                                                                                                                                                                                                                                                                                                                                          | `boolean`                                                                   | No       | -       |
| `hideShiftedArrow`            | When true, hides the arrow when it cannot be centered to the reference element.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -       |
| `hideWhenDetached`            | Whether to hide the content when the trigger becomes fully occluded.                                                                                                                                                                                                                                                                                                                                                                                                         | `boolean`                                                                   | No       | -       |
| `hideWhenEmpty`               | When true, hides the content when there are no items matching the filter.                                                                                                                                                                                                                                                                                                                                                                                                    | `boolean`                                                                   | No       | -       |
| `memoDependencies`            | Reactive dependencies that should invalidate the memoized content subtree.                                                                                                                                                                                                                                                                                                                                                                                                   | `unknown[]`                                                                 | No       | -       |
| `position`                    | The positioning mode to use, inline is the default and you can control the position using CSS. popper positions content in the same way as our other primitives, for example Popover or DropdownMenu.                                                                                                                                                                                                                                                                        | `"inline" \| "popper"`                                                      | No       | -       |
| `positionStrategy`            | The type of CSS position property to use.                                                                                                                                                                                                                                                                                                                                                                                                                                    | `"fixed" \| "absolute"`                                                     | No       | -       |
| `prioritizePosition`          | Force content to be position within the viewport. Might overlap the reference element, which may not be desired.                                                                                                                                                                                                                                                                                                                                                             | `boolean`                                                                   | No       | -       |
| `reference`                   | The custom element or virtual element that will be set as the reference to position the floating element. If provided, it will replace the default anchor element.                                                                                                                                                                                                                                                                                                           | `ReferenceElement`                                                          | No       | -       |
| `side`                        | The preferred side of the trigger to render against when open. Will be reversed when collisions occur and avoidCollisions is enabled. If the opposite side collides as well, the content stays on this axis unless fallbackAxisSideDirection is set.                                                                                                                                                                                                                         | `"top" \| "right" \| "bottom" \| "left"`                                    | No       | -       |
| `sideFlip`                    | Flip to the opposite side when colliding with boundary. Only the opposite side is tried, unless fallbackAxisSideDirection is set.                                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `sideOffset`                  | The distance in pixels from the trigger.                                                                                                                                                                                                                                                                                                                                                                                                                                     | `number`                                                                    | No       | -       |
| `sticky`                      | The sticky behavior on the align axis. partial will keep the content in the boundary as long as the trigger is at least partially in the boundary whilst "always" will keep the content in the boundary regardless.                                                                                                                                                                                                                                                          | `"partial" \| "always"`                                                     | No       | -       |
| `updatePositionStrategy`      | Strategy to update the position of the floating element on every animation frame.                                                                                                                                                                                                                                                                                                                                                                                            | `"always" \| "optimized"`                                                   | No       | -       |

**Events**

| Name                 | Description                                                                                                                                                                           | Type                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `escapeKeyDown`      | Event handler called when the escape key is down. Can be prevented.                                                                                                                   | `[event: KeyboardEvent]`                                |
| `focusOutside`       | Event handler called when the focus moves outside of the DismissableLayer. Can be prevented.                                                                                          | `[event: FocusOutsideEvent]`                            |
| `interactOutside`    | Event handler called when an interaction happens outside the DismissableLayer. Specifically, when a pointerdown event happens outside or focus moves outside of it. Can be prevented. | `[event: PointerDownOutsideEvent \| FocusOutsideEvent]` |
| `pointerDownOutside` | Event handler called when a pointerdown event happens outside of the DismissableLayer. Can be prevented.                                                                              | `[event: PointerDownOutsideEvent]`                      |

### Viewport

The scrolling viewport that contains all of the items.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `nonce`   | Will add nonce attribute to the style tag which can be used by Content Security Policy. If omitted, inherits globally from ConfigProvider.        | `string`             | No       | -       |

### Item

The component that contains the autocomplete items. When selected, the item's string value fills the input.

**Props**

| Name        | Description                                                                                                                                                                                                     | Type                 | Required | Default |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`        | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                        | `AsTag \| Component` | No       | `"div"` |
| `asChild`   | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                               | `boolean`            | No       | -       |
| `disabled`  | When true, prevents the user from interacting with the item.                                                                                                                                                    | `boolean`            | No       | -       |
| `textValue` | A string representation of the item contents. If the children are not plain text, then the textValue prop must also be set to a plain text representation, which will be used for autocomplete in the ComboBox. | `string`             | No       | -       |
| `value`     | The value given as data when submitted with a name.                                                                                                                                                             | `T`                  | Yes      | -       |

**Events**

| Name     | Description                                                                                        | Type                      |
| -------- | -------------------------------------------------------------------------------------------------- | ------------------------- |
| `select` | Event handler called when the selecting item. It can be prevented by calling event.preventDefault. | `[event: SelectEvent<T>]` |

**Slots**

| Name       | Description                            | Type      |
| ---------- | -------------------------------------- | --------- |
| `selected` | Whether the item is currently selected | `boolean` |

### Group

Used to group multiple items. Use in conjunction with `AutocompleteLabel` to ensure good accessibility via automatic labelling.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Label

Used to render the label of a group. It won't be focusable using arrow keys.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `for`     |                                                                                                                                                   | `string`             | No       | -       |

### Separator

Used to visually separate items in the Autocomplete.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Arrow

An optional arrow element to render alongside the content. This can be used to help visually link the trigger with the `AutocompleteContent`. Must be rendered inside `AutocompleteContent`. Only available when `position` is set to `popper`.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"svg"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `height`  | The height of the arrow in pixels.                                                                                                                | `number`             | No       | `5`     |
| `rounded` | When true, render the rounded version of arrow. Do not work with as/asChild                                                                       | `boolean`            | No       | -       |
| `width`   | The width of the arrow in pixels.                                                                                                                 | `number`             | No       | `10`    |

### Virtualizer

Virtual container to achieve list virtualization.

See the [virtualization guide](../guides/virtualization.md) for more general info on virtualization.

**Props**

| Name           | Description                                              | Type                                    | Required | Default |
| -------------- | -------------------------------------------------------- | --------------------------------------- | -------- | ------- |
| `estimateSize` | Estimated size (in px) of each item                      | `number \| ((index: number) => number)` | No       | -       |
| `options`      | List of items                                            | `T`                                     | Yes      | -       |
| `overscan`     | Number of items rendered outside the visible area        | `number`                                | No       | -       |
| `textContent`  | Text content for each item to achieve type-ahead feature | `((option: T) => string)`               | No       | -       |

**Slots**

| Name          | Description | Type                                |
| ------------- | ----------- | ----------------------------------- |
| `option`      |             | `T`                                 |
| `virtualizer` |             | `Virtualizer<HTMLElement, Element>` |
| `virtualItem` |             | `VirtualItem`                       |

## Examples

### Basic usage

The `modelValue` is a string that reflects whatever the user types. Selecting an item fills the input with that item's text.

```vue
<script setup lang="ts">
import {
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompletePortal,
  AutocompleteRoot,
} from 'reka-ui'
import { ref } from 'vue'

const searchText = ref('')
const fruits = ['Apple', 'Banana', 'Orange', 'Grapes', 'Pineapple']
</script>

<template>
  <AutocompleteRoot v-model="searchText">
    <AutocompleteInput placeholder="Type a fruit..." />
    <AutocompletePortal>
      <AutocompleteContent>
        <AutocompleteItem v-for="fruit in fruits" :key="fruit" :value="fruit">
          {{ fruit }}
        </AutocompleteItem>
      </AutocompleteContent>
    </AutocompletePortal>
  </AutocompleteRoot>
</template>
```

### Hide menu when empty

Use the `hideWhenEmpty` prop on `AutocompleteContent` to hide the menu when no items match the filter.

```vue
<template>
  <AutocompleteRoot v-model="searchText">
    <AutocompleteInput placeholder="Type a fruit..." />
    <AutocompletePortal>
      <AutocompleteContent hide-when-empty>
        <AutocompleteItem v-for="fruit in fruits" :key="fruit" :value="fruit">
          {{ fruit }}
        </AutocompleteItem>
      </AutocompleteContent>
    </AutocompletePortal>
  </AutocompleteRoot>
</template>
```

### With form submission

The Autocomplete value is submitted as a regular text field in forms.

```vue
<script setup lang="ts">
import {
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompletePortal,
  AutocompleteRoot,
} from 'reka-ui'
import { ref } from 'vue'

const query = ref('')
const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix']
</script>

<template>
  <form>
    <AutocompleteRoot v-model="query" name="city">
      <AutocompleteInput placeholder="Enter a city..." />
      <AutocompletePortal>
        <AutocompleteContent>
          <AutocompleteItem v-for="city in cities" :key="city" :value="city">
            {{ city }}
          </AutocompleteItem>
        </AutocompleteContent>
      </AutocompletePortal>
    </AutocompleteRoot>
  </form>
</template>
```

## Accessibility

Adheres to the [Combobox WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox).

### Keyboard Interactions
