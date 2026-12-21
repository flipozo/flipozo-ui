---
url: /docs/components/dropdown-menu.md
description: >-
  Displays a menu to the user—such as a set of actions or functions—triggered by
  a button.
---

# DropdownMenu

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup lang="ts">
import {
  DropdownMenuArrow,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuFilter,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger />

    <DropdownMenuPortal>
      <DropdownMenuContent>
        <DropdownMenuFilter />
        <DropdownMenuLabel />
        <DropdownMenuItem />

        <DropdownMenuGroup>
          <DropdownMenuItem />
        </DropdownMenuGroup>

        <DropdownMenuCheckboxItem>
          <DropdownMenuItemIndicator />
        </DropdownMenuCheckboxItem>

        <DropdownMenuRadioGroup>
          <DropdownMenuRadioItem>
            <DropdownMenuItemIndicator />
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger />
          <DropdownMenuPortal>
            <DropdownMenuSubContent />
          </DropdownMenuPortal>
        </DropdownMenuSub>

        <DropdownMenuSeparator />
        <DropdownMenuArrow />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a dropdown menu.

**Props**

| Name            | Description                                                                                                                                                                                                                               | Type             | Required | Default |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | -------- | ------- |
| `defaultOpen`   | The open state of the dropdown menu when it is initially rendered. Use when you do not need to control its open state.                                                                                                                    | `boolean`        | No       | -       |
| `dir`           | The reading direction of the combobox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode.                                                                                     | `"ltr" \| "rtl"` | No       | -       |
| `modal`         | The modality of the dropdown menu. When set to true, interaction with outside elements will be disabled and only menu content will be visible to screen readers.                                                                          | `boolean`        | No       | `true`  |
| `open`          | The controlled open state of the menu. Can be used as v-model:open.                                                                                                                                                                       | `boolean`        | No       | -       |
| `unmountOnHide` | When set to false, the menu content and its submenus will not be unmounted when closed, but instead hidden with CSS. Useful when you want to keep the state of the content, or to improve performance by not remounting it on every open. | `boolean`        | No       | `true`  |

**Events**

| Name          | Description                                                      | Type                 |
| ------------- | ---------------------------------------------------------------- | -------------------- |
| `update:open` | Event handler called when the open state of the submenu changes. | `[payload: boolean]` |

**Slots**

| Name   | Description        | Type      |
| ------ | ------------------ | --------- |
| `open` | Current open state | `boolean` |

### Trigger

The button that toggles the dropdown menu. By default, the `DropdownMenuContent` will position itself against the trigger.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |
| `disabled` | When true, prevents the user from interacting with item                                                                                           | `boolean`            | No       | -          |

### Portal

When used, portals the content part into the `body`.

**Props**

| Name         | Description                                                                                                                | Type                    | Required | Default |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------- | -------- | ------- |
| `defer`      | Defer the resolving of a Teleport target until other parts of the application have mounted (requires Vue 3.5.0+) reference | `boolean`               | No       | -       |
| `disabled`   | Disable teleport and render the component inline reference                                                                 | `boolean`               | No       | -       |
| `forceMount` | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.        | `boolean`               | No       | -       |
| `to`         | Vue native teleport component prop :to reference                                                                           | `string \| HTMLElement` | No       | -       |

### Content

The component that pops out when the dropdown menu is open.

**Props**

| Name                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Type                                                                        | Required | Default |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------- | ------- |
| `align`                      | The preferred alignment against the trigger. May change when collisions occur.                                                                                                                                                                                                                                                                                                                                                                                               | `"start" \| "center" \| "end"`                                              | No       | -       |
| `alignFlip`                  | Flip alignment when colliding with boundary. May only occur when prioritizePosition is true.                                                                                                                                                                                                                                                                                                                                                                                 | `boolean`                                                                   | No       | -       |
| `alignOffset`                | An offset in pixels from the start or end alignment options.                                                                                                                                                                                                                                                                                                                                                                                                                 | `number`                                                                    | No       | -       |
| `arrowPadding`               | The padding between the arrow and the edges of the content. If your content has border-radius, this will prevent it from overflowing the corners.                                                                                                                                                                                                                                                                                                                            | `number`                                                                    | No       | -       |
| `as`                         | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                                                                                                                                                                     | `AsTag \| Component`                                                        | No       | `"div"` |
| `asChild`                    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `avoidCollisions`            | When true, overrides the side and align preferences to prevent collisions with boundary edges.                                                                                                                                                                                                                                                                                                                                                                               | `boolean`                                                                   | No       | -       |
| `collisionBoundary`          | The element used as the collision boundary. By default this is the viewport, though you can provide additional element(s) to be included in this check.                                                                                                                                                                                                                                                                                                                      | `Element \| (Element \| null)[] \| null`                                    | No       | -       |
| `collisionPadding`           | The distance in pixels from the boundary edges where collision detection should occur. Accepts a number (same for all sides), or a partial padding object, for example: { top: 20, left: 20 }.                                                                                                                                                                                                                                                                               | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No       | -       |
| `disableUpdateOnLayoutShift` | Whether to disable the update position for the content when the layout shifted.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -       |
| `fallbackAxisSideDirection`  | Whether to also try the perpendicular sides when neither the preferred side nor its opposite fits within the boundary, and which of them to try first. For side="left" or "right", start tries top then bottom and end tries bottom then top. For side="top" or "bottom", start tries left then right and end tries right then left (mirrored in RTL). none keeps the content on the axis of the preferred side. Only applies when avoidCollisions and sideFlip are enabled. | `"start" \| "end" \| "none"`                                                | No       | -       |
| `forceMount`                 | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                                                                                                                                                                                                                                                                                                                                                          | `boolean`                                                                   | No       | -       |
| `hideShiftedArrow`           | When true, hides the arrow when it cannot be centered to the reference element.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -       |
| `hideWhenDetached`           | Whether to hide the content when the trigger becomes fully occluded.                                                                                                                                                                                                                                                                                                                                                                                                         | `boolean`                                                                   | No       | -       |
| `loop`                       | When true, keyboard navigation will loop from last item to first, and vice versa.                                                                                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `memoDependencies`           | Reactive dependencies that should invalidate the memoized content subtree.                                                                                                                                                                                                                                                                                                                                                                                                   | `unknown[]`                                                                 | No       | -       |
| `positionStrategy`           | The type of CSS position property to use.                                                                                                                                                                                                                                                                                                                                                                                                                                    | `"fixed" \| "absolute"`                                                     | No       | -       |
| `prioritizePosition`         | Force content to be position within the viewport. Might overlap the reference element, which may not be desired.                                                                                                                                                                                                                                                                                                                                                             | `boolean`                                                                   | No       | -       |
| `reference`                  | The custom element or virtual element that will be set as the reference to position the floating element. If provided, it will replace the default anchor element.                                                                                                                                                                                                                                                                                                           | `ReferenceElement`                                                          | No       | -       |
| `side`                       | The preferred side of the trigger to render against when open. Will be reversed when collisions occur and avoidCollisions is enabled. If the opposite side collides as well, the content stays on this axis unless fallbackAxisSideDirection is set.                                                                                                                                                                                                                         | `"top" \| "right" \| "bottom" \| "left"`                                    | No       | -       |
| `sideFlip`                   | Flip to the opposite side when colliding with boundary. Only the opposite side is tried, unless fallbackAxisSideDirection is set.                                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `sideOffset`                 | The distance in pixels from the trigger.                                                                                                                                                                                                                                                                                                                                                                                                                                     | `number`                                                                    | No       | -       |
| `spaceExtendsTypeahead`      | When true, Space pressed while a typeahead search is in progress is added to the search instead of selecting the focused item, so that labels with several words, like "New Private Window", can be reached by typing. With no search in progress, Space still selects the focused item.                                                                                                                                                                                     | `boolean`                                                                   | No       | -       |
| `sticky`                     | The sticky behavior on the align axis. partial will keep the content in the boundary as long as the trigger is at least partially in the boundary whilst "always" will keep the content in the boundary regardless.                                                                                                                                                                                                                                                          | `"partial" \| "always"`                                                     | No       | -       |
| `updatePositionStrategy`     | Strategy to update the position of the floating element on every animation frame.                                                                                                                                                                                                                                                                                                                                                                                            | `"always" \| "optimized"`                                                   | No       | -       |

**Events**

| Name                 | Description                                                                                                                                                                           | Type                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `closeAutoFocus`     | Event handler called when auto-focusing on close. Can be prevented.                                                                                                                   | `[event: Event]`                                        |
| `escapeKeyDown`      | Event handler called when the escape key is down. Can be prevented.                                                                                                                   | `[event: KeyboardEvent]`                                |
| `focusOutside`       | Event handler called when the focus moves outside of the DismissableLayer. Can be prevented.                                                                                          | `[event: FocusOutsideEvent]`                            |
| `interactOutside`    | Event handler called when an interaction happens outside the DismissableLayer. Specifically, when a pointerdown event happens outside or focus moves outside of it. Can be prevented. | `[event: PointerDownOutsideEvent \| FocusOutsideEvent]` |
| `openAutoFocus`      | Event handler called when auto-focusing on open. Can be prevented.                                                                                                                    | `[event: Event]`                                        |
| `pointerDownOutside` | Event handler called when a pointerdown event happens outside of the DismissableLayer. Can be prevented.                                                                              | `[event: PointerDownOutsideEvent]`                      |

### Filter

An optional search input inside `DropdownMenuContent` or `DropdownMenuSubContent`. It integrates text input with the menu's keyboard navigation.

**Props**

| Name         | Description                                                                                                                                       | Type                 | Required | Default   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | --------- |
| `as`         | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"input"` |
| `asChild`    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -         |
| `autoFocus`  | Focus on element when mounted.                                                                                                                    | `boolean`            | No       | -         |
| `disabled`   | When true, prevents the user from interacting with the filter input.                                                                              | `boolean`            | No       | -         |
| `modelValue` | The controlled value of the filter. Can be binded with v-model.                                                                                   | `string`             | No       | -         |

**Events**

| Name                | Description                                  | Type       |
| ------------------- | -------------------------------------------- | ---------- |
| `update:modelValue` | Event handler called when the value changes. | `[string]` |

**Slots**

| Name         | Description          | Type                  |
| ------------ | -------------------- | --------------------- |
| `modelValue` | Current input values | `string \| undefined` |

### Arrow

An optional arrow element to render alongside the dropdown menu. This can be used to help visually link the trigger with the `DropdownMenuContent`. Must be rendered inside `DropdownMenuContent`.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"svg"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `height`  | The height of the arrow in pixels.                                                                                                                | `number`             | No       | `5`     |
| `rounded` | When true, render the rounded version of arrow. Do not work with as/asChild                                                                       | `boolean`            | No       | -       |
| `width`   | The width of the arrow in pixels.                                                                                                                 | `number`             | No       | `10`    |

### Item

The component that contains the dropdown menu items.

**Props**

| Name        | Description                                                                                                                                                                                       | Type                 | Required | Default |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`        | The element or component this component should render as. Can be overwritten by asChild.                                                                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`   | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                 | `boolean`            | No       | -       |
| `disabled`  | When true, prevents the user from interacting with the item.                                                                                                                                      | `boolean`            | No       | -       |
| `textValue` | Optional text used for typeahead purposes. By default the typeahead behavior will use the .textContent of the item. Use this when the content is complex, or you have non-textual content inside. | `string`             | No       | -       |

**Events**

| Name     | Description                                                                                                                                                                           | Type             |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `select` | Event handler called when the user selects an item (via mouse or keyboard). Calling event.preventDefault in this handler will prevent the menu from closing when selecting that item. | `[event: Event]` |

### Group

Used to group multiple `DropdownMenuItem`s.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Label

Used to render a label. It won't be focusable using arrow keys.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### CheckboxItem

An item that can be controlled and rendered like a checkbox.

**Props**

| Name         | Description                                                                                                                                                                                       | Type                               | Required | Default |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | -------- | ------- |
| `as`         | The element or component this component should render as. Can be overwritten by asChild.                                                                                                          | `AsTag \| Component`               | No       | `"div"` |
| `asChild`    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                 | `boolean`                          | No       | -       |
| `disabled`   | When true, prevents the user from interacting with the item.                                                                                                                                      | `boolean`                          | No       | -       |
| `modelValue` | The controlled checked state of the item. Can be used as v-model.                                                                                                                                 | `false \| true \| "indeterminate"` | No       | -       |
| `textValue`  | Optional text used for typeahead purposes. By default the typeahead behavior will use the .textContent of the item. Use this when the content is complex, or you have non-textual content inside. | `string`                           | No       | -       |

**Events**

| Name                | Description                                                                                                                                                                           | Type                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `select`            | Event handler called when the user selects an item (via mouse or keyboard). Calling event.preventDefault in this handler will prevent the menu from closing when selecting that item. | `[event: Event]`     |
| `update:modelValue` | Event handler called when the value changes.                                                                                                                                          | `[payload: boolean]` |

**Slots**

| Name         | Description              | Type                               |
| ------------ | ------------------------ | ---------------------------------- |
| `checked`    | Current checked state    | `false \| true \| "indeterminate"` |
| `modelValue` | Current modelValue state | `CheckedState`                     |

### RadioGroup

Used to group multiple `DropdownMenuRadioItem`s.

**Props**

| Name         | Description                                                                                                                                       | Type                 | Required | Default |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`         | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `modelValue` | The value of the selected item in the group.                                                                                                      | `AcceptableValue`    | No       | -       |

**Events**

| Name                | Description                                  | Type                         |
| ------------------- | -------------------------------------------- | ---------------------------- |
| `update:modelValue` | Event handler called when the value changes. | `[payload: AcceptableValue]` |

### RadioItem

An item that can be controlled and rendered like a radio.

**Props**

| Name        | Description                                                                                                                                                                                       | Type                 | Required | Default |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`        | The element or component this component should render as. Can be overwritten by asChild.                                                                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`   | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                 | `boolean`            | No       | -       |
| `disabled`  | When true, prevents the user from interacting with the item.                                                                                                                                      | `boolean`            | No       | -       |
| `textValue` | Optional text used for typeahead purposes. By default the typeahead behavior will use the .textContent of the item. Use this when the content is complex, or you have non-textual content inside. | `string`             | No       | -       |
| `value`     | The unique value of the item.                                                                                                                                                                     | `AcceptableValue`    | Yes      | -       |

**Events**

| Name     | Description                                                                                                                                                                           | Type             |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `select` | Event handler called when the user selects an item (via mouse or keyboard). Calling event.preventDefault in this handler will prevent the menu from closing when selecting that item. | `[event: Event]` |

**Slots**

| Name      | Description           | Type      |
| --------- | --------------------- | --------- |
| `checked` | Current checked state | `boolean` |

### ItemIndicator

Renders when the parent `DropdownMenuCheckboxItem` or `DropdownMenuRadioItem` is checked. You can style this element directly, or you can use it as a wrapper to put an icon into, or both.

**Props**

| Name         | Description                                                                                                                                       | Type                 | Required | Default |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`         | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `forceMount` | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                               | `boolean`            | No       | -       |

### Separator

Used to visually separate items in the dropdown menu.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Sub

Contains all the parts of a submenu.

**Props**

| Name          | Description                                                                                                            | Type      | Required | Default |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- | --------- | -------- | ------- |
| `defaultOpen` | The open state of the dropdown menu when it is initially rendered. Use when you do not need to control its open state. | `boolean` | No       | -       |
| `open`        | The controlled open state of the menu. Can be used as v-model:open.                                                    | `boolean` | No       | -       |

**Events**

| Name          | Description                                                      | Type                 |
| ------------- | ---------------------------------------------------------------- | -------------------- |
| `update:open` | Event handler called when the open state of the submenu changes. | `[payload: boolean]` |

**Slots**

| Name   | Description        | Type      |
| ------ | ------------------ | --------- |
| `open` | Current open state | `boolean` |

### SubTrigger

An item that opens a submenu. Must be rendered inside `DropdownMenuSub`.

**Props**

| Name            | Description                                                                                                                                                                                                                                                                          | Type                 | Required | Default |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- | -------- | ------- |
| `as`            | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                             | `AsTag \| Component` | No       | `"div"` |
| `asChild`       | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                    | `boolean`            | No       | -       |
| `disabled`      | When true, prevents the user from interacting with the item.                                                                                                                                                                                                                         | `boolean`            | No       | -       |
| `graceDuration` | How long (in milliseconds) the pointer is given to reach the submenu after leaving the trigger. While it moves towards the submenu within this time, hovering other items won't close the submenu. Increase it for users who move the pointer slowly or on devices under heavy load. | `number`             | No       | -       |
| `textValue`     | Optional text used for typeahead purposes. By default the typeahead behavior will use the .textContent of the item. Use this when the content is complex, or you have non-textual content inside.                                                                                    | `string`             | No       | -       |

### SubContent

The component that pops out when a submenu is open. Must be rendered inside `DropdownMenuSub`.

**Props**

| Name                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Type                                                                        | Required | Default |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------- | ------- |
| `alignFlip`                  | Flip alignment when colliding with boundary. May only occur when prioritizePosition is true.                                                                                                                                                                                                                                                                                                                                                                                 | `boolean`                                                                   | No       | -       |
| `alignOffset`                | An offset in pixels from the start or end alignment options.                                                                                                                                                                                                                                                                                                                                                                                                                 | `number`                                                                    | No       | -       |
| `arrowPadding`               | The padding between the arrow and the edges of the content. If your content has border-radius, this will prevent it from overflowing the corners.                                                                                                                                                                                                                                                                                                                            | `number`                                                                    | No       | -       |
| `as`                         | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                                                                                                                                                                     | `AsTag \| Component`                                                        | No       | `"div"` |
| `asChild`                    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `avoidCollisions`            | When true, overrides the side and align preferences to prevent collisions with boundary edges.                                                                                                                                                                                                                                                                                                                                                                               | `boolean`                                                                   | No       | -       |
| `collisionBoundary`          | The element used as the collision boundary. By default this is the viewport, though you can provide additional element(s) to be included in this check.                                                                                                                                                                                                                                                                                                                      | `Element \| (Element \| null)[] \| null`                                    | No       | -       |
| `collisionPadding`           | The distance in pixels from the boundary edges where collision detection should occur. Accepts a number (same for all sides), or a partial padding object, for example: { top: 20, left: 20 }.                                                                                                                                                                                                                                                                               | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No       | -       |
| `disableUpdateOnLayoutShift` | Whether to disable the update position for the content when the layout shifted.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -       |
| `fallbackAxisSideDirection`  | Whether to also try the perpendicular sides when neither the preferred side nor its opposite fits within the boundary, and which of them to try first. For side="left" or "right", start tries top then bottom and end tries bottom then top. For side="top" or "bottom", start tries left then right and end tries right then left (mirrored in RTL). none keeps the content on the axis of the preferred side. Only applies when avoidCollisions and sideFlip are enabled. | `"start" \| "end" \| "none"`                                                | No       | -       |
| `forceMount`                 | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                                                                                                                                                                                                                                                                                                                                                          | `boolean`                                                                   | No       | -       |
| `hideShiftedArrow`           | When true, hides the arrow when it cannot be centered to the reference element.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -       |
| `hideWhenDetached`           | Whether to hide the content when the trigger becomes fully occluded.                                                                                                                                                                                                                                                                                                                                                                                                         | `boolean`                                                                   | No       | -       |
| `loop`                       | When true, keyboard navigation will loop from last item to first, and vice versa.                                                                                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `memoDependencies`           | Reactive dependencies that should invalidate the memoized content subtree.                                                                                                                                                                                                                                                                                                                                                                                                   | `unknown[]`                                                                 | No       | -       |
| `positionStrategy`           | The type of CSS position property to use.                                                                                                                                                                                                                                                                                                                                                                                                                                    | `"fixed" \| "absolute"`                                                     | No       | -       |
| `prioritizePosition`         | Force content to be position within the viewport. Might overlap the reference element, which may not be desired.                                                                                                                                                                                                                                                                                                                                                             | `boolean`                                                                   | No       | -       |
| `reference`                  | The custom element or virtual element that will be set as the reference to position the floating element. If provided, it will replace the default anchor element.                                                                                                                                                                                                                                                                                                           | `ReferenceElement`                                                          | No       | -       |
| `sideFlip`                   | Flip to the opposite side when colliding with boundary. Only the opposite side is tried, unless fallbackAxisSideDirection is set.                                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `sideOffset`                 | The distance in pixels from the trigger.                                                                                                                                                                                                                                                                                                                                                                                                                                     | `number`                                                                    | No       | -       |
| `spaceExtendsTypeahead`      | When true, Space pressed while a typeahead search is in progress is added to the search instead of selecting the focused item, so that labels with several words, like "New Private Window", can be reached by typing. With no search in progress, Space still selects the focused item.                                                                                                                                                                                     | `boolean`                                                                   | No       | -       |
| `sticky`                     | The sticky behavior on the align axis. partial will keep the content in the boundary as long as the trigger is at least partially in the boundary whilst "always" will keep the content in the boundary regardless.                                                                                                                                                                                                                                                          | `"partial" \| "always"`                                                     | No       | -       |
| `updatePositionStrategy`     | Strategy to update the position of the floating element on every animation frame.                                                                                                                                                                                                                                                                                                                                                                                            | `"always" \| "optimized"`                                                   | No       | -       |

**Events**

| Name                 | Description                                                                                                                                                                           | Type                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `closeAutoFocus`     | Event handler called when auto-focusing on close. Can be prevented.                                                                                                                   | `[event: Event]`                                        |
| `entryFocus`         | Event handler called when container is being focused. Can be prevented.                                                                                                               | `[event: Event]`                                        |
| `escapeKeyDown`      | Event handler called when the escape key is down. Can be prevented.                                                                                                                   | `[event: KeyboardEvent]`                                |
| `focusOutside`       | Event handler called when the focus moves outside of the DismissableLayer. Can be prevented.                                                                                          | `[event: FocusOutsideEvent]`                            |
| `interactOutside`    | Event handler called when an interaction happens outside the DismissableLayer. Specifically, when a pointerdown event happens outside or focus moves outside of it. Can be prevented. | `[event: PointerDownOutsideEvent \| FocusOutsideEvent]` |
| `openAutoFocus`      | Event handler called when auto-focusing on open. Can be prevented.                                                                                                                    | `[event: Event]`                                        |
| `pointerDownOutside` | Event handler called when a pointerdown event happens outside of the DismissableLayer. Can be prevented.                                                                              | `[event: PointerDownOutsideEvent]`                      |

## Examples

### With submenus

You can create submenus by using `DropdownMenuSub` in combination with its parts.

```vue line=9-11,24-33
<script setup lang="ts">
import {
  DropdownMenuArrow,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent>
        <DropdownMenuItem>…</DropdownMenuItem>
        <DropdownMenuItem>…</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Sub menu →</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Sub menu item</DropdownMenuItem>
              <DropdownMenuItem>Sub menu item</DropdownMenuItem>
              <DropdownMenuArrow />
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem>…</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

### With disabled items

You can add special styles to disabled items via the `data-disabled` attribute.

```vue line=18
<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent>
        <DropdownMenuItem class="DropdownMenuItem" disabled> … </DropdownMenuItem>
        <DropdownMenuItem class="DropdownMenuItem"> … </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

```css line=2
/* styles.css */
.DropdownMenuItem[data-disabled] {
  color: gainsboro;
}
```

### With separators

Use the `Separator` part to add a separator between items.

```vue line=7,18,20
<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent>
        <DropdownMenuItem>…</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>…</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>…</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

### With labels

Use the `Label` part to help label a section.

```vue line=5,17
<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent>
        <DropdownMenuLabel>Label</DropdownMenuLabel>
        <DropdownMenuItem>…</DropdownMenuItem>
        <DropdownMenuItem>…</DropdownMenuItem>
        <DropdownMenuItem>…</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

### With checkbox items

Use the `CheckboxItem` part to add an item that can be checked.

```vue line=5,26-31
<script setup lang="ts">
import { Icon } from '@iconify/vue'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui'
import { ref } from 'vue'

const checked = ref(false)
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent>
        <DropdownMenuItem>…</DropdownMenuItem>
        <DropdownMenuItem>…</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem v-model="checked">
          <DropdownMenuItemIndicator>
            <Icon icon="radix-icons:check" />
          </DropdownMenuItemIndicator>
          Checkbox item
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

### With radio items

Use the `RadioGroup` and `RadioItem` parts to add an item that can be checked amongst others.

```vue line=8-9,22-41
<script setup lang="ts">
import { Icon } from '@iconify/vue'
import {
  DropdownMenuContent,
  DropdownMenuItemIndicator,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
import { ref } from 'vue'

const color = ref(false)
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup v-model="color">
          <DropdownMenuRadioItem value="red">
            <DropdownMenuItemIndicator>
              <Icon icon="radix-icons:check" />
            </DropdownMenuItemIndicator>
            Red
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="blue">
            <DropdownMenuItemIndicator>
              <Icon icon="radix-icons:check" />
            </DropdownMenuItemIndicator>
            Blue
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="green">
            <DropdownMenuItemIndicator>
              <Icon icon="radix-icons:check" />
            </DropdownMenuItemIndicator>
            Green
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

### With complex items

You can add extra decorative elements in the `Item` parts, such as images.

```vue line=17,21
<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <img src="…" />
          Adolfo Hess
        </DropdownMenuItem>
        <DropdownMenuItem>
          <img src="…" />
          Miyah Myles
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

### Constrain the content/sub-content size

You may want to constrain the width of the content (or sub-content) so that it matches the trigger (or sub-trigger) width. You may also want to constrain its height to not exceed the viewport.

We expose several CSS custom properties such as `--reka-dropdown-menu-trigger-width` and `--reka-dropdown-menu-content-available-height` to support this. Use them to constrain the content dimensions.

```vue line=9-12
<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent class="DropdownMenuContent" :side-offset="5"> … </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

```css line=3-4
/* styles.css */
.DropdownMenuContent {
  width: var(--reka-dropdown-menu-trigger-width);
  max-height: var(--reka-dropdown-menu-content-available-height);
}
```

### Origin-aware animations

We expose a CSS custom property `--reka-dropdown-menu-content-transform-origin`. Use it to animate the content from its computed origin based on `side`, `sideOffset`, `align`, `alignOffset` and any collisions.

```vue line=9
<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent class="DropdownMenuContent"> … </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

```css line=3
/* styles.css */
.DropdownMenuContent {
  transform-origin: var(--reka-dropdown-menu-content-transform-origin);
  animation: scaleIn 0.5s ease-out;
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
```

### Collision-aware animations

We expose `data-side` and `data-align` attributes. Their values will change at runtime to reflect collisions. Use them to create collision and direction-aware animations.

```vue line=9
<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>…</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent class="DropdownMenuContent"> … </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

```css line=6-11
/* styles.css */
.DropdownMenuContent {
  animation-duration: 0.6s;
  animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
}
.DropdownMenuContent[data-side='top'] {
  animation-name: slideUp;
}
.DropdownMenuContent[data-side='bottom'] {
  animation-name: slideDown;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### With filtering

Use `DropdownMenuFilter` with a computed list to control which items are displayed. This example matches labels without regard to case and displays a message when no items match.

```vue
<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuFilter,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
  useId,
} from 'reka-ui'
import { computed, ref } from 'vue'

const menuId = useId()
const search = ref('')
const items = [
  { id: 'new-tab', label: 'New Tab' },
  { id: 'new-window', label: 'New Window' },
  { id: 'bookmarks', label: 'Show Bookmarks' },
  { id: 'history', label: 'Show History' },
]
const filteredItems = computed(() =>
  items.filter((item) => item.label.toLowerCase().includes(search.value.toLowerCase())),
)
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>Browse actions</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent>
        <DropdownMenuFilter
          v-model="search"
          auto-focus
          aria-label="Filter actions"
          placeholder="Filter actions…"
        />
        <DropdownMenuItem v-for="item in filteredItems" :id="`${menuId}-${item.id}`" :key="item.id">
          {{ item.label }}
        </DropdownMenuItem>
        <div v-if="filteredItems.length === 0">No actions found.</div>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

### Keep the content mounted when closed

By default the content is removed when the menu closes. Use `:unmount-on-hide="false"` on `DropdownMenuRoot` to keep it, and the content of its submenus, mounted and only hide it, for example to preserve the state of the elements inside it between openings.

While closed, the hidden content does not act as an open menu: it does not trap focus, take part in keyboard navigation or typeahead, block pointer events outside of it, lock the body scroll or hide the rest of the page from assistive technologies. Focus still returns to the trigger when it closes.

```vue line=6
<script setup>
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
</script>

<template>
  <DropdownMenuRoot :unmount-on-hide="false">
    <DropdownMenuTrigger>Open</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent> … </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
```

## Accessibility

Adheres to the [Menu Button WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button) and uses [roving tabindex](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_roving_tabindex) to manage focus movement among menu items.

### Keyboard Interactions

#### When focus is on the filter

The input keeps focus while keyboard navigation updates the highlighted item through `aria-activedescendant`.

## Custom APIs

Create your own API by abstracting the primitive parts into your own component.

### Abstract the arrow and item indicators

This example abstracts the `DropdownMenuArrow` and `DropdownMenuItemIndicator` parts. It also wraps implementation details for `CheckboxItem` and `RadioItem`.

#### Usage

```vue
<script setup lang="ts">
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './your-dropdown-menu'
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger>DropdownMenu trigger</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem>Item</DropdownMenuItem>
      <DropdownMenuLabel>Label</DropdownMenuLabel>
      <DropdownMenuGroup>Group</DropdownMenuGroup>
      <DropdownMenuCheckboxItem>CheckboxItem</DropdownMenuCheckboxItem>
      <DropdownMenuSeparator>Separator</DropdownMenuSeparator>
      <DropdownMenuRadioGroup>
        <DropdownMenuRadioItem>RadioItem</DropdownMenuRadioItem>
        <DropdownMenuRadioItem>RadioItem</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
```

#### Implementation

```ts
export { default as DropdownMenuCheckboxItem } from 'DropdownMenuCheckboxItem.vue'
// your-dropdown-menu.ts
export { default as DropdownMenuContent } from 'DropdownMenuContent.vue'
export { default as DropdownMenuRadioItem } from 'DropdownMenuRadioItem.vue'

export {
  DropdownMenuRoot as DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui'
```

```vue
<!-- DropdownMenuContent.vue -->
<script setup lang="ts">
import type { DropdownMenuContentEmits, DropdownMenuContentProps } from 'reka-ui'
import { DropdownMenuContent, DropdownMenuPortal, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<DropdownMenuContentProps>()
const emits = defineEmits<DropdownMenuContentEmits>()

const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <DropdownMenuPortal>
    <DropdownMenuContent v-bind="forwarded">
      <slot />
    </DropdownMenuContent>
  </DropdownMenuPortal>
</template>
```

```vue
<!-- DropdownMenuCheckboxItem.vue -->
<script setup lang="ts">
import type { DropdownMenuCheckboxItemEmits, DropdownMenuCheckboxItemProps } from 'reka-ui'
import { CheckIcon } from '@radix-icons/vue'
import { DropdownMenuCheckboxItem, DropdownMenuItemIndicator, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<DropdownMenuCheckboxItemProps>()
const emits = defineEmits<DropdownMenuCheckboxItemEmits>()

const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <DropdownMenuCheckboxItem v-bind="forwarded">
    <span>
      <DropdownMenuItemIndicator>
        <CheckIcon />
      </DropdownMenuItemIndicator>
    </span>
    <slot />
  </DropdownMenuCheckboxItem>
</template>
```

```vue
<!-- DropdownMenuRadioItem.vue -->
<script setup lang="ts">
import type { DropdownMenuRadioItemEmits, DropdownMenuRadioItemProps } from 'reka-ui'
import { DotFilledIcon } from '@radix-icons/vue'
import { DropdownMenuItemIndicator, DropdownMenuRadioItem, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<DropdownMenuRadioItemProps>()
const emits = defineEmits<DropdownMenuRadioItemEmits>()

const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <DropdownMenuRadioItem v-bind="forwarded">
    <span>
      <DropdownMenuItemIndicator>
        <DotFilledIcon />
      </DropdownMenuItemIndicator>
    </span>
    <slot />
  </DropdownMenuRadioItem>
</template>
```
