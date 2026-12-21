---
url: /docs/components/menubar.md
description: >-
  A visually persistent menu common in desktop applications that provides quick
  access to a consistent set of commands.
---

# Menubar

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup lang="ts">
import {
  MenubarArrow,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarItemIndicator,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarRoot,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from './'
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger />
      <MenubarPortal>
        <MenubarContent>
          <MenubarLabel />
          <MenubarItem />

          <MenubarGroup>
            <MenubarItem />
          </MenubarGroup>

          <MenubarCheckboxItem>
            <MenubarItemIndicator />
          </MenubarCheckboxItem>

          <MenubarRadioGroup>
            <MenubarRadioItem>
              <MenubarItemIndicator />
            </MenubarRadioItem>
          </MenubarRadioGroup>

          <MenubarSub>
            <MenubarSubTrigger />
            <MenubarPortal>
              <MenubarSubContent />
            </MenubarPortal>
          </MenubarSub>

          <MenubarSeparator />
          <MenubarArrow />
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a menubar

**Props**

| Name            | Description                                                                                                                                                                                                                                       | Type             | Required | Default |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | -------- | ------- |
| `defaultValue`  | The value of the menu that should be open when initially rendered. Use when you do not need to control the value state.                                                                                                                           | `string`         | No       | -       |
| `dir`           | The reading direction of the combobox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode.                                                                                             | `"ltr" \| "rtl"` | No       | -       |
| `loop`          | When true, keyboard navigation will loop from last item to first, and vice versa.                                                                                                                                                                 | `boolean`        | No       | `false` |
| `modelValue`    | The controlled value of the menu to open. Can be used as v-model.                                                                                                                                                                                 | `string`         | No       | -       |
| `unmountOnHide` | When set to false, the content of each menu and its submenus will not be unmounted when closed, but instead hidden with CSS. Useful when you want to keep the state of the content, or to improve performance by not remounting it on every open. | `boolean`        | No       | `true`  |

**Events**

| Name                | Description                                  | Type               |
| ------------------- | -------------------------------------------- | ------------------ |
| `update:modelValue` | Event handler called when the value changes. | `[value: boolean]` |

**Slots**

| Name         | Description          | Type     |
| ------------ | -------------------- | -------- |
| `modelValue` | Current input values | `string` |

### Menu

A top level menu item, contains a trigger with content combination.

**Props**

| Name    | Description                                                                                                                                                | Type     | Required | Default |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | ------- |
| `value` | A unique value that associates the item with an active value when the navigation menu is controlled. This prop is managed automatically when uncontrolled. | `string` | No       | -       |

### Trigger

The button that toggles the content. By default, the `MenubarContent` will position itself against the trigger.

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

The component that pops out when a menu is open.

**Props**

| Name                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Type                                                                        | Required | Default   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------- | --------- |
| `align`                      | The preferred alignment against the trigger. May change when collisions occur.                                                                                                                                                                                                                                                                                                                                                                                               | `"start" \| "center" \| "end"`                                              | No       | `"start"` |
| `alignFlip`                  | Flip alignment when colliding with boundary. May only occur when prioritizePosition is true.                                                                                                                                                                                                                                                                                                                                                                                 | `boolean`                                                                   | No       | -         |
| `alignOffset`                | An offset in pixels from the start or end alignment options.                                                                                                                                                                                                                                                                                                                                                                                                                 | `number`                                                                    | No       | -         |
| `arrowPadding`               | The padding between the arrow and the edges of the content. If your content has border-radius, this will prevent it from overflowing the corners.                                                                                                                                                                                                                                                                                                                            | `number`                                                                    | No       | -         |
| `as`                         | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                                                                                                                                                                     | `AsTag \| Component`                                                        | No       | `"div"`   |
| `asChild`                    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -         |
| `avoidCollisions`            | When true, overrides the side and align preferences to prevent collisions with boundary edges.                                                                                                                                                                                                                                                                                                                                                                               | `boolean`                                                                   | No       | -         |
| `collisionBoundary`          | The element used as the collision boundary. By default this is the viewport, though you can provide additional element(s) to be included in this check.                                                                                                                                                                                                                                                                                                                      | `Element \| (Element \| null)[] \| null`                                    | No       | -         |
| `collisionPadding`           | The distance in pixels from the boundary edges where collision detection should occur. Accepts a number (same for all sides), or a partial padding object, for example: { top: 20, left: 20 }.                                                                                                                                                                                                                                                                               | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No       | -         |
| `disableUpdateOnLayoutShift` | Whether to disable the update position for the content when the layout shifted.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -         |
| `fallbackAxisSideDirection`  | Whether to also try the perpendicular sides when neither the preferred side nor its opposite fits within the boundary, and which of them to try first. For side="left" or "right", start tries top then bottom and end tries bottom then top. For side="top" or "bottom", start tries left then right and end tries right then left (mirrored in RTL). none keeps the content on the axis of the preferred side. Only applies when avoidCollisions and sideFlip are enabled. | `"start" \| "end" \| "none"`                                                | No       | -         |
| `forceMount`                 | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                                                                                                                                                                                                                                                                                                                                                          | `boolean`                                                                   | No       | -         |
| `hideShiftedArrow`           | When true, hides the arrow when it cannot be centered to the reference element.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -         |
| `hideWhenDetached`           | Whether to hide the content when the trigger becomes fully occluded.                                                                                                                                                                                                                                                                                                                                                                                                         | `boolean`                                                                   | No       | -         |
| `loop`                       | When true, keyboard navigation will loop from last item to first, and vice versa.                                                                                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -         |
| `memoDependencies`           | Reactive dependencies that should invalidate the memoized content subtree.                                                                                                                                                                                                                                                                                                                                                                                                   | `unknown[]`                                                                 | No       | -         |
| `positionStrategy`           | The type of CSS position property to use.                                                                                                                                                                                                                                                                                                                                                                                                                                    | `"fixed" \| "absolute"`                                                     | No       | -         |
| `prioritizePosition`         | Force content to be position within the viewport. Might overlap the reference element, which may not be desired.                                                                                                                                                                                                                                                                                                                                                             | `boolean`                                                                   | No       | -         |
| `reference`                  | The custom element or virtual element that will be set as the reference to position the floating element. If provided, it will replace the default anchor element.                                                                                                                                                                                                                                                                                                           | `ReferenceElement`                                                          | No       | -         |
| `side`                       | The preferred side of the trigger to render against when open. Will be reversed when collisions occur and avoidCollisions is enabled. If the opposite side collides as well, the content stays on this axis unless fallbackAxisSideDirection is set.                                                                                                                                                                                                                         | `"top" \| "right" \| "bottom" \| "left"`                                    | No       | -         |
| `sideFlip`                   | Flip to the opposite side when colliding with boundary. Only the opposite side is tried, unless fallbackAxisSideDirection is set.                                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -         |
| `sideOffset`                 | The distance in pixels from the trigger.                                                                                                                                                                                                                                                                                                                                                                                                                                     | `number`                                                                    | No       | -         |
| `spaceExtendsTypeahead`      | When true, Space pressed while a typeahead search is in progress is added to the search instead of selecting the focused item, so that labels with several words, like "New Private Window", can be reached by typing. With no search in progress, Space still selects the focused item.                                                                                                                                                                                     | `boolean`                                                                   | No       | -         |
| `sticky`                     | The sticky behavior on the align axis. partial will keep the content in the boundary as long as the trigger is at least partially in the boundary whilst "always" will keep the content in the boundary regardless.                                                                                                                                                                                                                                                          | `"partial" \| "always"`                                                     | No       | -         |
| `updatePositionStrategy`     | Strategy to update the position of the floating element on every animation frame.                                                                                                                                                                                                                                                                                                                                                                                            | `"always" \| "optimized"`                                                   | No       | -         |

**Events**

| Name                 | Description                                                                                                                                                                           | Type                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `closeAutoFocus`     | Event handler called when auto-focusing on close. Can be prevented.                                                                                                                   | `[event: Event]`                                        |
| `escapeKeyDown`      | Event handler called when the escape key is down. Can be prevented.                                                                                                                   | `[event: KeyboardEvent]`                                |
| `focusOutside`       | Event handler called when the focus moves outside of the DismissableLayer. Can be prevented.                                                                                          | `[event: FocusOutsideEvent]`                            |
| `interactOutside`    | Event handler called when an interaction happens outside the DismissableLayer. Specifically, when a pointerdown event happens outside or focus moves outside of it. Can be prevented. | `[event: PointerDownOutsideEvent \| FocusOutsideEvent]` |
| `openAutoFocus`      | Event handler called when auto-focusing on open. Can be prevented.                                                                                                                    | `[event: Event]`                                        |
| `pointerDownOutside` | Event handler called when a pointerdown event happens outside of the DismissableLayer. Can be prevented.                                                                              | `[event: PointerDownOutsideEvent]`                      |

### Arrow

An optional arrow element to render alongside a menubar menu. This can be used to help visually link the trigger with the `MenubarContent`. Must be rendered inside `MenubarContent`.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"svg"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `height`  | The height of the arrow in pixels.                                                                                                                | `number`             | No       | `5`     |
| `rounded` | When true, render the rounded version of arrow. Do not work with as/asChild                                                                       | `boolean`            | No       | -       |
| `width`   | The width of the arrow in pixels.                                                                                                                 | `number`             | No       | `10`    |

### Item

The component that contains the menubar items.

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

Used to group multiple `MenubarItem`s.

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

Used to group multiple `MenubarRadioItem`s.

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

Renders when the parent `MenubarCheckboxItem` or `MenubarRadioItem` is checked. You can style this element directly, or you can use it as a wrapper to put an icon into, or both.

**Props**

| Name         | Description                                                                                                                                       | Type                 | Required | Default |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`         | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `forceMount` | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                               | `boolean`            | No       | -       |

### Separator

Used to visually separate items in a menubar menu.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Sub

Contains all the parts of a submenu.

**Props**

| Name          | Description                                                                                                      | Type      | Required | Default |
| ------------- | ---------------------------------------------------------------------------------------------------------------- | --------- | -------- | ------- |
| `defaultOpen` | The open state of the submenu when it is initially rendered. Use when you do not need to control its open state. | `boolean` | No       | -       |
| `open`        | The controlled open state of the menu. Can be used as v-model:open.                                              | `boolean` | No       | -       |

**Events**

| Name          | Description                                                      | Type                 |
| ------------- | ---------------------------------------------------------------- | -------------------- |
| `update:open` | Event handler called when the open state of the submenu changes. | `[payload: boolean]` |

**Slots**

| Name   | Description        | Type      |
| ------ | ------------------ | --------- |
| `open` | Current open state | `boolean` |

### SubTrigger

An item that opens a submenu. Must be rendered inside `MenubarSub`.

**Props**

| Name            | Description                                                                                                                                                                                                                                                                          | Type                 | Required | Default |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- | -------- | ------- |
| `as`            | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                             | `AsTag \| Component` | No       | `"div"` |
| `asChild`       | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                    | `boolean`            | No       | -       |
| `disabled`      | When true, prevents the user from interacting with the item.                                                                                                                                                                                                                         | `boolean`            | No       | -       |
| `graceDuration` | How long (in milliseconds) the pointer is given to reach the submenu after leaving the trigger. While it moves towards the submenu within this time, hovering other items won't close the submenu. Increase it for users who move the pointer slowly or on devices under heavy load. | `number`             | No       | -       |
| `textValue`     | Optional text used for typeahead purposes. By default the typeahead behavior will use the .textContent of the item. Use this when the content is complex, or you have non-textual content inside.                                                                                    | `string`             | No       | -       |

### SubContent

The component that pops out when a submenu is open. Must be rendered inside `MenubarSub`.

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

You can create submenus by using `MenubarSub` in combination with its parts.

```vue line=9-11,25-34
<script setup lang="ts">
import {
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from 'reka-ui'
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger>…</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent>
          <MenubarItem>…</MenubarItem>
          <MenubarItem>…</MenubarItem>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>Sub menu →</MenubarSubTrigger>
            <MenubarPortal>
              <MenubarSubContent>
                <MenubarItem>Sub menu item</MenubarItem>
                <MenubarItem>Sub menu item</MenubarItem>
                <MenubarArrow />
              </MenubarSubContent>
            </MenubarPortal>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem>…</MenubarItem>
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

### With disabled items

You can add special styles to disabled items via the `data-disabled` attribute.

```vue line=13
<script setup lang="ts">
import {
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarTrigger,
} from 'reka-ui'
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger>…</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent>
          <MenubarItem class="MenubarItem" disabled> … </MenubarItem>
          <MenubarItem class="MenubarItem"> … </MenubarItem>
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

```css line=2
/* styles.css */
.MenubarItem[data-disabled] {
  color: gainsboro;
}
```

### With separators

Use the `Separator` part to add a separator between items.

```vue line=8,20,22
<script setup lang="ts">
import {
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarSeparator,
  MenubarTrigger,
} from 'reka-ui'
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger>…</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent>
          <MenubarItem>…</MenubarItem>
          <MenubarSeparator />
          <MenubarItem>…</MenubarItem>
          <MenubarSeparator />
          <MenubarItem>…</MenubarItem>
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

### With labels

Use the `Label` part to help label a section.

```vue line=5,19
<script setup lang="ts">
import {
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarTrigger,
} from 'reka-ui'
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger>…</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent>
          <MenubarLabel>Label</MenubarLabel>
          <MenubarItem>…</MenubarItem>
          <MenubarItem>…</MenubarItem>
          <MenubarItem>…</MenubarItem>
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

### With checkbox items

Use the `CheckboxItem` part to add an item that can be checked.

```vue line=3,27-32
<script setup lang="ts">
import { Icon } from '@iconify/vue'
import {
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarItemIndicator,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarSeparator,
  MenubarTrigger,
} from 'reka-ui'

const checked = ref(true)
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger>…</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent>
          <MenubarItem>…</MenubarItem>
          <MenubarItem>…</MenubarItem>
          <MenubarSeparator />
          <MenubarCheckboxItem v-model="checked">
            <MenubarItemIndicator>
              <Icon icon="radix-icons:check" />
            </MenubarItemIndicator>
            Checkbox item
          </MenubarCheckboxItem>
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

### With radio items

Use the `RadioGroup` and `RadioItem` parts to add an item that can be checked amongst others.

```vue line=9-10,26-39
<script setup lang="ts">
import { Icon } from '@iconify/vue'
import {
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarItemIndicator,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarRoot,
  MenubarSeparator,
  MenubarTrigger,
} from 'reka-ui'

const color = ref('blue')
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger>…</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent>
          <MenubarRadioGroup v-model="color">
            <MenubarRadioItem value="red">
              <MenubarItemIndicator>
                <Icon icon="radix-icons:check" />
              </MenubarItemIndicator>
              Red
            </MenubarRadioItem>
            <MenubarRadioItem value="blue">
              <MenubarItemIndicator>
                <Icon icon="radix-icons:check" />
              </MenubarItemIndicator>
              Blue
            </MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

### With complex items

You can add extra decorative elements in the `Item` parts, such as images.

```vue line=12,16
<script setup lang="ts">
import {
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarTrigger,
} from 'reka-ui'
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger>…</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent>
          <MenubarItem>
            <img src="…" />
            Adolfo Hess
          </MenubarItem>
          <MenubarItem>
            <img src="…" />
            Miyah Myles
          </MenubarItem>
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

### Constrain the content/sub-content size

You may want to constrain the width of the content (or sub-content) so that it matches the trigger (or sub-trigger) width. You may also want to constrain its height to not exceed the viewport.

We expose several CSS custom properties such as `--reka-menubar-trigger-width` and `--reka-menubar-content-available-height` to support this. Use them to constrain the content dimensions.

```vue line=10-13
<script setup lang="ts">
import {
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarTrigger,
} from 'reka-ui'
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger> Trigger </MenubarTrigger>
      <MenubarPortal>
        <MenubarContent class="MenubarContent" :side-offset="5" :align-offset="-3">
          <MenubarItem> New Tab </MenubarItem>
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

```css line=3-4
/* styles.css */
.MenubarContent {
  width: var(--reka-menubar-trigger-width);
  max-height: var(--reka-menubar-content-available-height);
}
```

### Origin-aware animations

We expose a CSS custom property `--reka-menubar-content-transform-origin`. Use it to animate the content from its computed origin based on `side`, `sideOffset`, `align`, `alignOffset` and any collisions.

```vue line=10
<script setup lang="ts">
import { MenubarContent, MenubarMenu, MenubarPortal, MenubarRoot, MenubarTrigger } from 'reka-ui'
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger>…</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent class="MenubarContent"> … </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

```css line=3
/* styles.css */
.MenubarContent {
  transform-origin: var(--reka-menubar-content-transform-origin);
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

```vue line=10
<script setup lang="ts">
import { MenubarContent, MenubarMenu, MenubarPortal, MenubarRoot, MenubarTrigger } from 'reka-ui'
</script>

<template>
  <MenubarRoot>
    <MenubarMenu>
      <MenubarTrigger>…</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent class="MenubarContent"> … </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

```css line=6-11
/* styles.css */
.MenubarContent {
  animation-duration: 0.6s;
  animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
}
.MenubarContent[data-side='top'] {
  animation-name: slideUp;
}
.MenubarContent[data-side='bottom'] {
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

### Keep the content mounted when closed

By default the content is removed when the menu closes. Use `:unmount-on-hide="false"` on `MenubarRoot` to keep the content of every menu and its submenus mounted and only hide it, for example to preserve the state of the elements inside them between openings.

While closed, the hidden content does not act as an open menu: it does not take focus, take part in keyboard navigation or typeahead, or react to Escape and outside clicks. Arrow keys still move between the menus, and focus still returns to the trigger when the menubar closes.

```vue line=6
<script setup>
import { MenubarContent, MenubarMenu, MenubarPortal, MenubarRoot, MenubarTrigger } from 'reka-ui'
</script>

<template>
  <MenubarRoot :unmount-on-hide="false">
    <MenubarMenu>
      <MenubarTrigger>File</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent> … </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>
```

## Accessibility

Adheres to the [Menu Button WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubutton) and uses [roving tabindex](https://www.w3.org/WAI/ARIA/apg/patterns/kbd_roving_tabindex) to manage focus movement among menu items.

### Keyboard Interactions
