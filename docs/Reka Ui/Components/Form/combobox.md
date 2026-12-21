---
url: /docs/components/combobox.md
description: Choose from a list of suggested values with full keyboard support.
---

# Combobox

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup lang="ts">
import {
  ComboboxAnchor,
  ComboboxArrow,
  ComboboxCancel,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxViewport,
} from 'reka-ui'
</script>

<template>
  <ComboboxRoot>
    <ComboboxAnchor>
      <ComboboxInput />
      <ComboboxTrigger />
      <ComboboxCancel />
    </ComboboxAnchor>

    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxViewport>
          <ComboboxEmpty />

          <ComboboxItem>
            <ComboboxItemIndicator />
          </ComboboxItem>

          <ComboboxSeparator />

          <ComboboxGroup>
            <ComboboxLabel />
            <ComboboxItem>
              <ComboboxItemIndicator />
            </ComboboxItem>
          </ComboboxGroup>
        </ComboboxViewport>

        <ComboboxArrow />
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a Combobox

**Props**

| Name                      | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Type                                  | Required | Default |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------- | ------- |
| `as`                      | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                                                                                                                                                                                    | `AsTag \| Component`                  | No       | `"div"` |
| `asChild`                 | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                                                                                                                                                                                           | `boolean`                             | No       | -       |
| `by`                      | Use this to compare objects by a particular field, or pass your own comparison function for complete control over how objects are compared.                                                                                                                                                                                                                                                                                                                                                 | `string \| ((a: T, b: T) => boolean)` | No       | -       |
| `clearValue`              | A function returning the value the modelValue is reset to when the combobox is cleared and resetModelValueOnClear is true, e.g. () => undefined. When omitted, the modelValue is reset to null (or \[] if multiple). If multiple, return the array to reset to: any other result is ignored and \[] is used. A controlled combobox that is also given a defaultValue falls back to that default whenever its modelValue is undefined, so do not combine the two when clearing to undefined. | `(() => ClearValue)`                  | No       | -       |
| `defaultOpen`             | The open state of the combobox when it is initially rendered. Use when you do not need to control its open state.                                                                                                                                                                                                                                                                                                                                                                           | `boolean`                             | No       | -       |
| `defaultValue`            | The value of the listbox when initially rendered. Use when you do not need to control the state of the Listbox                                                                                                                                                                                                                                                                                                                                                                              | `T \| T[]`                            | No       | -       |
| `dir`                     | The reading direction of the listbox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode.                                                                                                                                                                                                                                                                                                                                        | `"ltr" \| "rtl"`                      | No       | -       |
| `disabled`                | When true, prevents the user from interacting with listbox                                                                                                                                                                                                                                                                                                                                                                                                                                  | `boolean`                             | No       | -       |
| `highlightOnHover`        | When true, hover over item will trigger highlight                                                                                                                                                                                                                                                                                                                                                                                                                                           | `boolean`                             | No       | `true`  |
| `ignoreFilter`            | When true, disable the default filters                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `boolean`                             | No       | -       |
| `loop`                    | When true, keyboard navigation will loop from last item to first, and vice versa.                                                                                                                                                                                                                                                                                                                                                                                                           | `boolean`                             | No       | -       |
| `max`                     | Maximum number of options the user can select. Only applies when multiple is true. A selection that would go over it (click, Enter, range or select-all) is blocked and emits invalid. 0 means no limit. It does not clamp a modelValue set programmatically.                                                                                                                                                                                                                               | `number`                              | No       | `0`     |
| `modelValue`              | The controlled value of the listbox. Can be binded with v-model.                                                                                                                                                                                                                                                                                                                                                                                                                            | `T \| T[]`                            | No       | -       |
| `multiple`                | Whether multiple options can be selected or not.                                                                                                                                                                                                                                                                                                                                                                                                                                            | `boolean`                             | No       | -       |
| `name`                    | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                                                                                                                                                                                                                                                                                                                                                         | `string`                              | No       | -       |
| `open`                    | The controlled open state of the Combobox. Can be binded with v-model:open.                                                                                                                                                                                                                                                                                                                                                                                                                 | `boolean`                             | No       | -       |
| `openOnClick`             | Whether to open the combobox when the input is clicked                                                                                                                                                                                                                                                                                                                                                                                                                                      | `boolean`                             | No       | `false` |
| `openOnFocus`             | Whether to open the combobox when the input is focused                                                                                                                                                                                                                                                                                                                                                                                                                                      | `boolean`                             | No       | `false` |
| `required`                | When true, indicates that the user must set the value before the owning form can be submitted.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                             | No       | -       |
| `resetModelValueOnClear`  | When true the modelValue will be reset to null (or \[] if multiple). Use clearValue to reset to another value.                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                             | No       | `false` |
| `resetSearchTermOnBlur`   | Whether to reset the searchTerm when the Combobox input blurred                                                                                                                                                                                                                                                                                                                                                                                                                             | `boolean`                             | No       | `true`  |
| `resetSearchTermOnSelect` | Whether to reset the searchTerm when the Combobox value is selected                                                                                                                                                                                                                                                                                                                                                                                                                         | `boolean`                             | No       | `true`  |
| `unmountOnHide`           | When set to false, the Combobox content will not be unmounted when closed, but instead hidden with CSS. Useful when you want to improve performance by not remounting the content on every open.                                                                                                                                                                                                                                                                                            | `boolean`                             | No       | `true`  |

**Events**

| Name                | Description                                                                                                                   | Type                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `highlight`         | Event handler when highlighted element changes.                                                                               | `[payload: { ref: HTMLElement; value: T; }]` |
| `invalid`           | Event handler called when a selection is blocked because it would go over max. The payload is the first value over the limit. | `[payload: T]`                               |
| `update:modelValue` | Event handler called when the value changes.                                                                                  | `[value: T \| ClearValue]`                   |
| `update:open`       | Event handler called when the open state of the combobox changes.                                                             | `[value: boolean]`                           |

**Slots**

| Name         | Description          | Type       |
| ------------ | -------------------- | ---------- |
| `open`       | Current open state   | `boolean`  |
| `modelValue` | Current active value | `T \| T[]` |

### Anchor

Used as an anchor if you set `ComboboxContent`'s position to `popper`.

**Props**

| Name        | Description                                                                                                                                       | Type                 | Required | Default |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`        | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`   | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `reference` | The reference (or anchor) element that is being referred to for positioning. If not provided will use the current component as anchor.            | `ReferenceElement`   | No       | -       |

### Input

The input component to search through the combobox items.

**Props**

| Name           | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Type                     | Required | Default   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------ | -------- | --------- |
| `as`           | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                                                                                                                                                                                                                             | `AsTag \| Component`     | No       | `"input"` |
| `asChild`      | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                                                                                                                                                                                                                                    | `boolean`                | No       | -         |
| `autoFocus`    | Focus on element when mounted.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `boolean`                | No       | -         |
| `disabled`     | When true, prevents the user from interacting with item                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                | No       | -         |
| `displayValue` | The display value of input for selected item. Does not work with multiple.                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `((val: any) => string)` | No       | -         |
| `focusOnOpen`  | Whether to move focus to the input when the combobox opens, whether it is opened by the trigger, the keyboard or the open prop. Set to false to leave focus where it is, for example to keep the on-screen keyboard closed on touch devices when the input sits inside ComboboxContent. The user can still focus the input to type and navigate. While the combobox is open, ArrowDown / ArrowUp on a focused ComboboxTrigger move focus to the input. This is separate from autoFocus, which only focuses the input when it mounts. | `boolean`                | No       | `true`    |
| `modelValue`   | The controlled value of the filter. Can be binded with v-model.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `string`                 | No       | -         |

**Events**

| Name                | Description                                  | Type       |
| ------------------- | -------------------------------------------- | ---------- |
| `update:modelValue` | Event handler called when the value changes. | `[string]` |

### Trigger

The button that toggles the Combobox Content.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |
| `disabled` | When true, prevents the user from interacting with item                                                                                           | `boolean`            | No       | -          |

### Cancel

The button that clears the search term.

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

You need to set `position="popper"` for `ComboboxContent` to make sure the position was automatically computed similar to `Popover` or `DropdownMenu`.

**Props**

| Name         | Description                                                                                                                | Type                    | Required | Default |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------- | -------- | ------- |
| `defer`      | Defer the resolving of a Teleport target until other parts of the application have mounted (requires Vue 3.5.0+) reference | `boolean`               | No       | -       |
| `disabled`   | Disable teleport and render the component inline reference                                                                 | `boolean`               | No       | -       |
| `forceMount` | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.        | `boolean`               | No       | -       |
| `to`         | Vue native teleport component prop :to reference                                                                           | `string \| HTMLElement` | No       | -       |

### Content

The component that pops out when the combobox is open.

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

The component that contains the combobox items.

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

### ItemIndicator

Renders when the item is selected. You can style this element directly, or you can use it as a wrapper to put an icon into, or both.

**Props**

| Name         | Description                                                                                                                                       | Type                 | Required | Default  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | -------- |
| `as`         | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"span"` |
| `asChild`    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -        |
| `forceMount` | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                               | `boolean`            | No       | -        |

### Group

Used to group multiple items. use in conjunction with `ComboboxLabel` to ensure good accessibility via automatic labelling.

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

Used to visually separate items in the Combobox

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Arrow

An optional arrow element to render alongside the content. This can be used to help visually link the trigger with the `ComboboxContent`. Must be rendered inside `ComboboxContent`. Only available when `position` is set to `popper`.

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

Combobox items **must** be filtered manually before passing them over to the virtualizer. See [example below](#virtualized-combobox-with-working-filtering).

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

### Binding objects as values

Unlike native HTML form controls which only allow you to provide strings as values, `reka-ui` supports binding complex objects as well.

Make sure to set the `displayValue` prop to set the input value on item selection.

```vue line=12,17,23
<script setup lang="ts">
import { ComboboxContent, ComboboxInput, ComboboxItem, ComboboxPortal, ComboboxRoot } from 'reka-ui'
import { ref } from 'vue'

const people = [
  { id: 1, name: 'Durward Reynolds' },
  { id: 2, name: 'Kenton Towne' },
  { id: 3, name: 'Therese Wunsch' },
  { id: 4, name: 'Benedict Kessler' },
  { id: 5, name: 'Katelyn Rohan' },
]
const selectedPeople = ref(people[0])
</script>

<template>
  <ComboboxRoot v-model="selectedPeople">
    <ComboboxInput :display-value="(v) => v.name" />
    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxItem
          v-for="person in people"
          :key="person.id"
          :value="person"
          :disabled="person.unavailable"
        >
          {{ person.name }}
        </ComboboxItem>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

### Selecting multiple values

The `Combobox` component allows you to select multiple values. You can enable this by providing an array of values instead of a single value.

```vue line=12,17-18
<script setup lang="ts">
import { ComboboxRoot } from 'reka-ui'
import { ref } from 'vue'

const people = [
  { id: 1, name: 'Durward Reynolds' },
  { id: 2, name: 'Kenton Towne' },
  { id: 3, name: 'Therese Wunsch' },
  { id: 4, name: 'Benedict Kessler' },
  { id: 5, name: 'Katelyn Rohan' },
]
const selectedPeople = ref([people[0], people[1]])
</script>

<template>
  <ComboboxRoot v-model="selectedPeople" multiple> … </ComboboxRoot>
</template>
```

### Custom filtering

Internally, `ComboboxRoot` will filter the item based on the rendered text.

However, you may also provide your own custom filtering logic together with setting `ignoreFilter="true"`.

```vue line=15,16,22,28
<script setup lang="ts">
import {
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
  useFilter,
} from 'reka-ui'
import { ref } from 'vue'

const people = [
  { id: 1, name: 'Durward Reynolds' },
  { id: 2, name: 'Kenton Towne' },
  { id: 3, name: 'Therese Wunsch' },
  { id: 4, name: 'Benedict Kessler' },
  { id: 5, name: 'Katelyn Rohan' },
]
const selectedPeople = ref(people[0])
const searchTerm = ref('')

const { startsWith } = useFilter({ sensitivity: 'base' })
const filteredPeople = computed(() => people.filter((p) => startsWith(p.name, searchTerm.value)))
</script>

<template>
  <ComboboxRoot v-model="selectedPeople" :ignore-filter="true">
    <ComboboxInput v-model="searchTerm" />
    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxItem v-for="person in filteredPeople" :key="person.id" :value="person">
          {{ person.name }}
        </ComboboxItem>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

### Custom label

By default the `Combobox` will use the input contents as the label for screenreaders. If you'd like more control over what is announced to assistive technologies, use the [Label](/docs/components/label) component.

```vue line=8,10
<script setup lang="ts">
import { ComboboxInput, ComboboxRoot, Label } from 'reka-ui'
import { ref } from 'vue'
</script>

<template>
  <ComboboxRoot v-model="selectedPeople">
    <Label for="person">Person: </Label>
    <ComboboxInput id="person" placeholder="Select a person" />
    …
  </ComboboxRoot>
</template>
```

### With disabled items

You can add special styles to disabled items via the `data-disabled` attribute.

```vue line=19
<script setup lang="ts">
import { ComboboxContent, ComboboxInput, ComboboxItem, ComboboxPortal, ComboboxRoot } from 'reka-ui'
import { ref } from 'vue'
</script>

<template>
  <ComboboxRoot>
    <ComboboxInput />
    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxItem class="ComboboxItem" disabled> … </ComboboxItem>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

```css line=2
/* styles.css */
.ComboboxItem[data-disabled] {
  color: 'gainsboro';
}
```

### With separators

Use the `Separator` part to add a separator between items.

```vue line=21
<script setup lang="ts">
import {
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxSeparator,
} from 'reka-ui'
import { ref } from 'vue'
</script>

<template>
  <ComboboxRoot>
    <ComboboxInput />
    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxItem>…</ComboboxItem>
        <ComboboxItem>…</ComboboxItem>
        <ComboboxItem>…</ComboboxItem>
        <ComboboxSeparator />
        <ComboboxItem>…</ComboboxItem>
        <ComboboxItem>…</ComboboxItem>
        <ComboboxItem>…</ComboboxItem>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

### With grouped items

Use the `Group` and `Label` parts to group items in a section.

```vue line=19,20,24
<script setup lang="ts">
import {
  ComboboxContent,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
} from 'reka-ui'
import { ref } from 'vue'
</script>

<template>
  <ComboboxRoot>
    <ComboboxInput />
    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxGroup>
          <ComboboxLabel>Label</ComboboxLabel>
          <ComboboxItem>…</ComboboxItem>
          <ComboboxItem>…</ComboboxItem>
          <ComboboxItem>…</ComboboxItem>
        </ComboboxGroup>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

### With complex items

You can use custom content in your items.

```vue line=21
<script setup lang="ts">
import {
  ComboboxContent,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
} from 'reka-ui'
import { ref } from 'vue'
</script>

<template>
  <ComboboxRoot>
    <ComboboxInput />
    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxItem>
          <img src="…" />
          Adolfo Hess
          <ComboboxItemIndicator />
        </ComboboxItem>
        …
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

### Prevent select behavior

By default, selecting `ComboboxItem` would close the content, and update the `modelValue` with the provided value.
You can prevent this behavior by preventing default `@select.prevent`.

```vue line=11
<script setup lang="ts">
import {
  ComboboxContent,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
} from 'reka-ui'
import { ref } from 'vue'
</script>

<template>
  <ComboboxRoot>
    <ComboboxInput />
    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxItem @select.prevent> Item A </ComboboxItem>
        …
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

### Custom clear value

When `resetModelValueOnClear` is `true`, clicking `ComboboxCancel` will reset the `modelValue` to `null`, or to `[]` in multiple-select mode. Pass a function to `clearValue` to reset to the value it returns instead.

For example, pass `:clear-value="() => undefined"` to clear a single selection to `undefined` instead of `null`.

In multiple-select mode the function should return the array to reset to. Any other result is ignored and the `modelValue` resets to `[]`.

```vue line=12,18-19
<script setup lang="ts">
import {
  ComboboxCancel,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
} from 'reka-ui'
import { ref } from 'vue'

const selectedPerson = ref<string | undefined>('Durward Reynolds')
</script>

<template>
  <ComboboxRoot v-model="selectedPerson" reset-model-value-on-clear :clear-value="() => undefined">
    <ComboboxInput placeholder="Search person..." />
    <ComboboxCancel>Clear</ComboboxCancel>
    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxItem value="Durward Reynolds"> Durward Reynolds </ComboboxItem>
        <ComboboxItem value="Kenton Towne"> Kenton Towne </ComboboxItem>
        <ComboboxItem value="Therese Wunsch"> Therese Wunsch </ComboboxItem>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

### Keep focus on open

By default, opening the combobox moves focus to `ComboboxInput`, including when the input is placed inside `ComboboxContent`. This is separate from `autoFocus`, which only focuses the input when it mounts.

Set `focus-on-open` to `false` to leave focus where it is when the combobox opens, for example to keep the on-screen keyboard closed on touch devices. The user can still focus the input to type and navigate. While the combobox is open, pressing ArrowDown or ArrowUp on a focused `ComboboxTrigger` moves focus to the input.

`ComboboxTrigger` is left out of the tab order by default (`tabindex="-1"`). When the input sits inside `ComboboxContent`, the trigger is usually the only control that opens the list, so give it `tabindex="0"` to let keyboard users reach it.

```vue line=7,12
<script setup lang="ts">
import {
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from 'reka-ui'
</script>

<template>
  <ComboboxRoot>
    <ComboboxTrigger tabindex="0"> Select a fruit </ComboboxTrigger>
    <ComboboxPortal>
      <ComboboxContent>
        <ComboboxInput :focus-on-open="false" placeholder="Search..." />
        <ComboboxViewport>
          <ComboboxItem value="Apple"> Apple </ComboboxItem>
          <ComboboxItem value="Banana"> Banana </ComboboxItem>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

### Virtualized combobox with working filtering

Combobox items **must** be filtered manually before passing them over to the virtualizer.

See the [virtualization guide](../guides/virtualization.md) for more general info on virtualization.

```vue line=9-10,17,19-28
<script setup lang="ts">
import {
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxViewport,
  ComboboxVirtualizer,
  useFilter,
} from 'reka-ui'
import { computed, ref } from 'vue'

const people = Array.from({ length: 100000 }).map((_, id) => ({ id, name: `Person #${id}` }))
const selectedPeople = ref(people[0])
const searchTerm = ref('')

const { contains } = useFilter({ sensitivity: 'base' })
const filteredPeople = computed(() => people.filter((p) => contains(p.name, searchTerm.value)))
</script>

<template>
  <ComboboxRoot v-model="selectedPeople">
    <ComboboxInput v-model="searchTerm" />
    <ComboboxPortal>
      <ComboboxContent class="max-h-[40vh] overflow-hidden">
        <ComboboxViewport>
          <ComboboxVirtualizer
            v-slot="{ option }"
            :options="filteredPeople"
            :text-content="(x) => x.name"
            :estimate-size="24"
          >
            <ComboboxItem :value="option">
              {{ option.name }}
            </ComboboxItem>
          </ComboboxVirtualizer>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

## Accessibility

Adheres to the [Combobox WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).

See the W3C [Combobox Autocomplete List](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/) example for more information.

### Keyboard Interactions

## Custom APIs

Create your own API by abstracting the primitive parts into your own component.

### Command Menu

Combobox can be use to build your own Command Menu.

#### Usage

```vue
<script setup lang="ts">
import { Command, CommandItem } from './your-command'
</script>

<template>
  <Command>
    <CommandItem value="1"> Item 1 </CommandItem>
    <CommandItem value="2"> Item 2 </CommandItem>
    <CommandItem value="3"> Item 3 </CommandItem>
  </Command>
</template>
```

#### Implementation

```ts
// your-command.ts
export { default as Command } from 'Command.vue'
export { default as CommandItem } from 'CommandItem.vue'
```

```vue
<!-- Command.vue -->
<script setup lang="ts">
import type { ComboboxRootEmits, ComboboxRootProps } from 'reka-ui'
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from '@radix-icons/vue'
import {
  ComboboxContent,
  ComboboxInput,
  ComboboxPortal,
  ComboboxRoot,
  useForwardPropsEmits,
} from 'reka-ui'

const props = defineProps<ComboboxRootProps>()
const emits = defineEmits<ComboboxRootEmits>()

const forward = useForwardPropsEmits(props, emits)
</script>

<template>
  <ComboboxRoot v-bind="forward" :open="true" model-value="">
    <ComboboxInput placeholder="Type a command or search…" />

    <ComboboxPortal>
      <ComboboxContent
        @escape-key-down.prevent
        @focus-outside.prevent
        @interact-outside.prevent
        @pointer-down-outside.prevent
      >
        <ComboboxViewport>
          <slot />
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
```

```vue
<!-- ComboboxItem.vue -->
<script setup lang="ts">
import type { ComboboxItemProps } from 'reka-ui'
import { CheckIcon } from '@radix-icons/vue'
import { ComboboxItem } from 'reka-ui'

const props = defineProps<ComboboxItemProps>()
</script>

<template>
  <ComboboxItem v-bind="props" @select.prevent>
    <slot />
  </ComboboxItem>
</template>
```
