---
url: /docs/components/toast.md
description: A succinct message that is displayed temporarily.
---

# Toast

## Installation

Install the component from your command line.

## Anatomy

Import the component.

```vue
<script setup lang="ts">
import {
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
} from 'reka-ui'
</script>

<template>
  <ToastProvider>
    <ToastRoot>
      <ToastTitle />
      <ToastDescription />
      <ToastAction />
      <ToastClose />
    </ToastRoot>

    <ToastViewport />
  </ToastProvider>
</template>
```

## API Reference

### Provider

The provider that wraps your toasts and toast viewport. It usually wraps the application.

**Props**

| Name                     | Description                                                                                                                                                                                                                                                                               | Type                                  | Required | Default          |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------- | ---------------- |
| `disableHoverPause`      | When true, toasts keep counting down while the pointer is over the viewport, so a toast can close while a pointer user is still reading it. Best kept to short status toasts without actions. Keyboard focus inside the viewport and a press or swipe on a toast always pause the toasts. | `boolean`                             | No       | -                |
| `disableSwipe`           | Whether to disable the ability to swipe to close the toast.                                                                                                                                                                                                                               | `boolean`                             | No       | -                |
| `disableWindowBlurPause` | When true, toasts keep counting down while the window is not focused, so a toast can close before the user comes back to the page. Keyboard focus inside the viewport still pauses the toasts until the window is focused again.                                                          | `boolean`                             | No       | -                |
| `duration`               | Time in milliseconds that each toast should remain visible for.                                                                                                                                                                                                                           | `number`                              | No       | `5000`           |
| `label`                  | An author-localized label for each toast. Used to help screen reader users associate the interruption with a toast. Defaults to the toastLabel message of ConfigProvider.                                                                                                                 | `string`                              | No       | `'Notification'` |
| `limit`                  | The maximum number of toasts shown at once. Older toasts beyond the limit get data-limited and inert rather than being removed, so they can be hidden or animated. No limit is applied when unset.                                                                                        | `number`                              | No       | -                |
| `swipeDirection`         | Direction of pointer swipe that should close the toast.                                                                                                                                                                                                                                   | `"right" \| "left" \| "down" \| "up"` | No       | `"right"`        |
| `swipeThreshold`         | Distance in pixels that the swipe must pass before a close is triggered.                                                                                                                                                                                                                  | `number`                              | No       | `50`             |
| `toastManager`           | A manager created with createToastManager(), to add toasts from outside components. Its toasts are listed by useToastManager().                                                                                                                                                           | `GlobalToastManager<any>`             | No       | -                |

### Viewport

The fixed area where toasts appear. Users can jump to the viewport by pressing a hotkey. It is up to you to ensure the discoverability of the hotkey for keyboard users.

**Props**

| Name      | Description                                                                                                                                                                                                                                                                                                                    | Type                                     | Required | Default                      |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- | -------- | ---------------------------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                       | `AsTag \| Component`                     | No       | `"ol"`                       |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                              | `boolean`                                | No       | -                            |
| `hotkey`  | The keys to use as the keyboard shortcut that will move focus to the toast viewport. Every entry must be pressed together: a modifier (altKey, ctrlKey, metaKey, shiftKey), a key code (KeyT) or a key name (t).                                                                                                               | `string[]`                               | No       | `["F8"]`                     |
| `label`   | An author-localized label for the toast viewport to provide context for screen reader users when navigating page landmarks. The available {hotkey} placeholder will be replaced for you. Alternatively, you can pass in a custom function to generate the label. Defaults to the toastViewportLabel message of ConfigProvider. | `string \| ((hotkey: string) => string)` | No       | `'Notifications ({hotkey})'` |

### Root

The toast that automatically closes. It should not be held open to [acquire a user response](/docs/components/toast#action).

**Props**

| Name          | Description                                                                                                                                                                                        | Type                           | Required | Default        |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | -------- | -------------- |
| `as`          | The element or component this component should render as. Can be overwritten by asChild.                                                                                                           | `AsTag \| Component`           | No       | `"li"`         |
| `asChild`     | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                  | `boolean`                      | No       | -              |
| `defaultOpen` | The open state of the dialog when it is initially rendered. Use when you do not need to control its open state.                                                                                    | `boolean`                      | No       | `true`         |
| `duration`    | Time in milliseconds that toast should remain visible for. Overrides value given to ToastProvider.                                                                                                 | `number`                       | No       | -              |
| `forceMount`  | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.                                                                                | `boolean`                      | No       | -              |
| `open`        | The controlled open state of the dialog. Can be bind as v-model:open.                                                                                                                              | `boolean`                      | No       | -              |
| `toast`       | A toast from useToastManager(). Its open, duration, type and status drive the toast, and ToastTitle, ToastDescription and ToastAction render its content.                                          | `ToastObject<any>`             | No       | -              |
| `type`        | Control the sensitivity of the toast for accessibility purposes. For toasts that are the result of a user action, choose foreground. Toasts generated from background tasks should use background. | `"foreground" \| "background"` | No       | `"foreground"` |

**Events**

| Name            | Description                                                                                                                                                                  | Type                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `escapeKeyDown` | Event handler called when the escape key is down. It can be prevented by calling event.preventDefault.                                                                       | `[event: KeyboardEvent]` |
| `pause`         | Event handler called when the dismiss timer is paused. This occurs when the pointer is moved over the viewport, the viewport is focused or when the window is blurred.       | `[]`                     |
| `resume`        | Event handler called when the dismiss timer is resumed. This occurs when the pointer is moved away from the viewport, the viewport is blurred or when the window is focused. | `[]`                     |
| `swipeCancel`   | Event handler called when swipe interaction is cancelled. It can be prevented by calling event.preventDefault.                                                               | `[event: SwipeEvent]`    |
| `swipeEnd`      | Event handler called at the end of a swipe interaction. It can be prevented by calling event.preventDefault.                                                                 | `[event: SwipeEvent]`    |
| `swipeMove`     | Event handler called during a swipe interaction. It can be prevented by calling event.preventDefault.                                                                        | `[event: SwipeEvent]`    |
| `swipeStart`    | Event handler called when starting a swipe interaction. It can be prevented by calling event.preventDefault.                                                                 | `[event: SwipeEvent]`    |
| `update:open`   | Event handler called when the open state changes                                                                                                                             | `[value: boolean]`       |

**Slots**

| Name        | Description                                          | Type      |
| ----------- | ---------------------------------------------------- | --------- |
| `open`      | Current open state                                   | `boolean` |
| `remaining` | Remaining time (in ms)                               | `number`  |
| `duration`  | Total time the toast will remain visible for (in ms) | `number`  |

### Portal

When used, portals the content part into the `body`.

**Props**

| Name         | Description                                                                                                                | Type                    | Required | Default |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------- | -------- | ------- |
| `defer`      | Defer the resolving of a Teleport target until other parts of the application have mounted (requires Vue 3.5.0+) reference | `boolean`               | No       | -       |
| `disabled`   | Disable teleport and render the component inline reference                                                                 | `boolean`               | No       | -       |
| `forceMount` | Used to force mounting when more control is needed. Useful when controlling animation with Vue animation libraries.        | `boolean`               | No       | -       |
| `to`         | Vue native teleport component prop :to reference                                                                           | `string \| HTMLElement` | No       | -       |

### Title

An optional title for the toast

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Description

The toast message.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Action

An action that is safe to ignore to ensure users are not expected to complete tasks with unexpected side effects as a result of a [time limit](https://www.w3.org/TR/UNDERSTANDING-WCAG20/time-limits-required-behaviors.html).

When obtaining a user response is necessary, portal an ["AlertDialog"](/docs/components/alert-dialog) styled as a toast into the viewport instead.

By default, clicking `ToastAction` dismisses the toast. Set `closeOnClick` to `false` when the action should run while keeping the toast visible.

```vue
<template>
  <ToastAction alt-text="Retry sending the message" :close-on-click="false" @click="retry">
    Retry
  </ToastAction>
</template>
```

**Props**

| Name           | Description                                                                                                                                                                                                                                                | Type                 | Required | Default    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `altText`      | A short description for an alternate way to carry out the action. For screen reader users who will not be able to navigate to the button easily/quickly. A rendered action requires altText, unless the toast passed to ToastRoot has actionProps.altText. | `string`             | No       | -          |
| `as`           | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                   | `AsTag \| Component` | No       | `"button"` |
| `asChild`      | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                          | `boolean`            | No       | -          |
| `closeOnClick` | Whether the action should close the toast when clicked.                                                                                                                                                                                                    | `boolean`            | No       | `true`     |

### Close

A button that allows users to dismiss the toast before its duration has elapsed.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

### Positioner

Positions a toast against an anchor element. Wrap `ToastRoot` in it to show a toast next to the element it relates to. Any prop that is not set falls back to `toast.positionerProps`.

**Props**

| Name                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Type                                                                        | Required | Default |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------- | ------- |
| `align`                      | The preferred alignment against the trigger. May change when collisions occur.                                                                                                                                                                                                                                                                                                                                                                                               | `"start" \| "center" \| "end"`                                              | No       | -       |
| `alignFlip`                  | Flip alignment when colliding with boundary. May only occur when prioritizePosition is true.                                                                                                                                                                                                                                                                                                                                                                                 | `boolean`                                                                   | No       | -       |
| `alignOffset`                | An offset in pixels from the start or end alignment options.                                                                                                                                                                                                                                                                                                                                                                                                                 | `number`                                                                    | No       | -       |
| `anchor`                     | The element to position the toast against. Defaults to toast.positionerProps.anchor.                                                                                                                                                                                                                                                                                                                                                                                         | `ReferenceElement \| null`                                                  | No       | -       |
| `arrowPadding`               | The padding between the arrow and the edges of the content. If your content has border-radius, this will prevent it from overflowing the corners.                                                                                                                                                                                                                                                                                                                            | `number`                                                                    | No       | -       |
| `as`                         | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                                                                                                                                                                     | `AsTag \| Component`                                                        | No       | `"div"` |
| `asChild`                    | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `avoidCollisions`            | When true, overrides the side and align preferences to prevent collisions with boundary edges.                                                                                                                                                                                                                                                                                                                                                                               | `boolean`                                                                   | No       | -       |
| `collisionBoundary`          | The element used as the collision boundary. By default this is the viewport, though you can provide additional element(s) to be included in this check.                                                                                                                                                                                                                                                                                                                      | `Element \| (Element \| null)[] \| null`                                    | No       | -       |
| `collisionPadding`           | The distance in pixels from the boundary edges where collision detection should occur. Accepts a number (same for all sides), or a partial padding object, for example: { top: 20, left: 20 }.                                                                                                                                                                                                                                                                               | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No       | -       |
| `dir`                        | The reading direction of the popper content when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode.                                                                                                                                                                                                                                                                                                                  | `"ltr" \| "rtl"`                                                            | No       | -       |
| `disableUpdateOnLayoutShift` | Whether to disable the update position for the content when the layout shifted.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -       |
| `fallbackAxisSideDirection`  | Whether to also try the perpendicular sides when neither the preferred side nor its opposite fits within the boundary, and which of them to try first. For side="left" or "right", start tries top then bottom and end tries bottom then top. For side="top" or "bottom", start tries left then right and end tries right then left (mirrored in RTL). none keeps the content on the axis of the preferred side. Only applies when avoidCollisions and sideFlip are enabled. | `"start" \| "end" \| "none"`                                                | No       | -       |
| `hideShiftedArrow`           | When true, hides the arrow when it cannot be centered to the reference element.                                                                                                                                                                                                                                                                                                                                                                                              | `boolean`                                                                   | No       | -       |
| `hideWhenDetached`           | Whether to hide the content when the trigger becomes fully occluded.                                                                                                                                                                                                                                                                                                                                                                                                         | `boolean`                                                                   | No       | -       |
| `positionStrategy`           | The type of CSS position property to use.                                                                                                                                                                                                                                                                                                                                                                                                                                    | `"fixed" \| "absolute"`                                                     | No       | -       |
| `prioritizePosition`         | Force content to be position within the viewport. Might overlap the reference element, which may not be desired.                                                                                                                                                                                                                                                                                                                                                             | `boolean`                                                                   | No       | -       |
| `side`                       | The preferred side of the trigger to render against when open. Will be reversed when collisions occur and avoidCollisions is enabled. If the opposite side collides as well, the content stays on this axis unless fallbackAxisSideDirection is set.                                                                                                                                                                                                                         | `"top" \| "right" \| "bottom" \| "left"`                                    | No       | -       |
| `sideFlip`                   | Flip to the opposite side when colliding with boundary. Only the opposite side is tried, unless fallbackAxisSideDirection is set.                                                                                                                                                                                                                                                                                                                                            | `boolean`                                                                   | No       | -       |
| `sideOffset`                 | The distance in pixels from the trigger.                                                                                                                                                                                                                                                                                                                                                                                                                                     | `number`                                                                    | No       | -       |
| `sticky`                     | The sticky behavior on the align axis. partial will keep the content in the boundary as long as the trigger is at least partially in the boundary whilst "always" will keep the content in the boundary regardless.                                                                                                                                                                                                                                                          | `"partial" \| "always"`                                                     | No       | -       |
| `toast`                      | The toast to position. Its positionerProps are used for any prop that is not set.                                                                                                                                                                                                                                                                                                                                                                                            | `ToastObject<any>`                                                          | Yes      | -       |
| `updatePositionStrategy`     | Strategy to update the position of the floating element on every animation frame.                                                                                                                                                                                                                                                                                                                                                                                            | `"always" \| "optimized"`                                                   | No       | -       |

### Arrow

An optional arrow element to render alongside an anchored toast. Must be rendered inside `ToastPositioner`.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"svg"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `height`  | The height of the arrow in pixels.                                                                                                                | `number`             | No       | `5`     |
| `width`   | The width of the arrow in pixels.                                                                                                                 | `number`             | No       | `10`    |

### useToastManager

Returns the toasts of the nearest `ToastProvider`, newest first, and the methods to manage them. It must be called inside `ToastProvider`.

The options of a toast:

Each toast in `toasts` also has `open` and an `updateKey` that increments whenever it is updated or added again.

### createToastManager

Creates a manager that adds toasts from anywhere, including outside components, such as in API clients or stores. Pass it to the `toastManager` prop of `ToastProvider`. It has the same `add`, `update`, `close` and `promise` methods as `useToastManager`, but not the `toasts` list.

Toasts added on the client before a `ToastProvider` has mounted are shown once it mounts. Toasts added during server-side rendering are dropped.

## Examples

### Toast manager

Render the toasts of `useToastManager()` in one place, and add toasts with it from any component inside `ToastProvider`. Pass each toast to `ToastRoot`; `ToastTitle`, `ToastDescription` and `ToastAction` render the toast's content when they have no slot content.

```vue
<!-- Toaster.vue -->
<script setup lang="ts">
import {
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastTitle,
  ToastViewport,
  useToastManager,
} from 'reka-ui'

const { toasts } = useToastManager()
</script>

<template>
  <ToastRoot v-for="toast in toasts" :key="toast.id" :toast="toast">
    <ToastTitle />
    <ToastDescription />
    <ToastAction />
    <ToastClose>Dismiss</ToastClose>
  </ToastRoot>
  <ToastViewport />
</template>
```

```vue
<!-- App.vue -->
<template>
  <ToastProvider>
    <SaveButton />
    <Toaster />
  </ToastProvider>
</template>
```

```vue
<!-- SaveButton.vue -->
<script setup lang="ts">
import { useToastManager } from 'reka-ui'

const toast = useToastManager()

function save() {
  toast.add({
    title: 'Saved',
    description: 'Your changes have been saved.',
    actionProps: { label: 'Undo', altText: 'Undo save', onClick: undo },
  })
}
</script>
```

A closed toast is removed from `toasts` once its exit animation ends.

### Global manager

Create a manager with `createToastManager()` to add toasts from outside components. Because it holds no state itself, it is safe to create at module level, including with SSR.

```ts
// toast.ts
import { createToastManager } from 'reka-ui'

export const toast = createToastManager()
```

```vue
<!-- App.vue -->
<script setup lang="ts">
import { toast } from './toast'
</script>

<template>
  <ToastProvider :toast-manager="toast">
    <RouterView />
    <Toaster />
  </ToastProvider>
</template>
```

```ts
// api.ts
import { toast } from './toast'

export async function fetchJson(url: string) {
  const response = await fetch(url)
  if (!response.ok) toast.add({ title: 'Request failed', description: response.statusText })
  return response.json()
}
```

### Promise

`promise()` shows a toast with `status: 'loading'`, which does not close by itself, then updates it to `success` or `error` when the promise settles. Style each state with `data-status`.

```ts
toast.promise(saveDocument(), {
  loading: 'Saving…',
  success: (doc) => `Saved ${doc.name}`,
  error: (error) => ({ title: 'Could not save', description: error.message }),
})
```

### Updating and deduplicating toasts

Keep the id returned by `add()` to update the toast later. Adding a toast with the id of a toast that is still open updates it in place and restarts its timer, instead of showing a duplicate.

```ts
const id = toast.add({ title: 'Uploading…', duration: 0 })
toast.update(id, (prev) => ({ title: 'Uploaded', duration: 3000 }))

// Only one "Offline" toast, however often this runs.
toast.add({ id: 'offline', title: 'You are offline' })
```

### Stacking toasts

Set `limit` on `ToastProvider` to cap the number of toasts shown. Older toasts beyond the limit get `data-limited` and `inert` so you can hide them. Each toast exposes `--reka-toast-index`, `--reka-toast-offset-y` and `--reka-toast-height`, and the viewport exposes `--reka-toast-frontmost-height` and `data-expanded`, to build a stack that expands on hover or focus.

```vue line=2
<template>
  <ToastProvider :limit="3">
    <Toaster />
  </ToastProvider>
</template>
```

```css
.ToastRoot {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 100%;
  transition:
    transform 300ms,
    opacity 300ms,
    height 300ms;
  /* Collapsed: each toast peeks out behind the newer one */
  height: var(--reka-toast-frontmost-height);
  transform: translateY(calc(var(--reka-toast-index) * -12px))
    scale(calc(1 - var(--reka-toast-index) * 0.05));
  z-index: calc(1000 - var(--reka-toast-index));
}
.ToastViewport[data-expanded] .ToastRoot {
  height: var(--reka-toast-height);
  transform: translateY(calc(var(--reka-toast-offset-y) * -1 - var(--reka-toast-index) * 12px));
}
.ToastRoot[data-limited] {
  opacity: 0;
}
```

### Anchored toasts

Wrap `ToastRoot` in `ToastPositioner` to show a toast next to an element, such as a "Copied" toast by a copy button. Pass the anchor element with `positionerProps` when adding the toast. Use a separate `ToastProvider` for anchored toasts, so they do not stack with the others.

```vue
<!-- AnchoredToaster.vue -->
<script setup lang="ts">
import {
  ToastArrow,
  ToastPositioner,
  ToastRoot,
  ToastTitle,
  ToastViewport,
  useToastManager,
} from 'reka-ui'

const { toasts } = useToastManager()
</script>

<template>
  <ToastViewport as="div">
    <ToastPositioner v-for="toast in toasts" :key="toast.id" :toast="toast" :side-offset="8">
      <ToastRoot :toast="toast" as="div">
        <ToastTitle />
        <ToastArrow />
      </ToastRoot>
    </ToastPositioner>
  </ToastViewport>
</template>
```

```ts
function copy(event: MouseEvent) {
  navigator.clipboard.writeText(text)
  anchoredToast.add({
    title: 'Copied',
    duration: 1500,
    positionerProps: { anchor: event.currentTarget as HTMLElement },
  })
}
```

### Custom hotkey

Override the default hotkey with the keys that must be pressed together. Each entry is a modifier (`altKey`, `ctrlKey`, `metaKey`, `shiftKey`), an `event.code` value such as `KeyT` from [keycode.info](https://keycode.info/), or an `event.key` value such as `t`.

```vue line=4
<template>
  <ToastProvider>
    ...
    <ToastViewport :hotkey="['altKey', 'KeyT']" />
  </ToastProvider>
</template>
```

### Custom duration

Customise the duration of a toast to override the provider value.

```vue line=2
<template>
  <ToastRoot :duration="3000">
    <ToastDescription>Saved!</ToastDescription>
  </ToastRoot>
</template>
```

### Pausing the timer

Toasts stop counting down while the pointer is over the viewport, while keyboard focus is inside it, and while the window is not focused. The hover and window pauses can each be turned off on `ToastProvider`:

- `disableHoverPause` keeps the timer running while the pointer is over the viewport.
- `disableWindowBlurPause` keeps the timer running while the window is not focused.

Keyboard focus inside the viewport always pauses the toasts, and so does a press or swipe on a toast, so a toast never closes while it is being used. Neither can be turned off.

Without the hover pause, a toast can disappear while a pointer user is still reading it. Keep it to short status toasts that have no actions.

```vue line=2
<template>
  <ToastProvider disable-hover-pause disable-window-blur-pause>
    <Toaster />
  </ToastProvider>
</template>
```

### Duplicate toasts

When a toast must appear every time a user clicks a button, use state to render multiple instances of the same toast (see below). Alternatively, you can abstract the parts to create your own [imperative API](/docs/components/toast#imperative-api).

```vue line=3,8
<template>
  <div>
    <form @submit="count++">
      ...
      <button>save</button>
    </form>

    <ToastRoot v-for="(_, index) in count" :key="index">
      <ToastDescription>Saved!</ToastDescription>
    </ToastRoot>
  </div>
</template>
```

### Animating swipe gesture

Combine `--reka-toast-swipe-move-[x|y]` and `--reka-toast-swipe-end-[x|y]` CSS variables with `data-swipe="[start|move|cancel|end]"` attributes to animate a swipe to close gesture. Here's an example:

```vue line=2
<template>
  <ToastProvider swipe-direction="right">
    <ToastRoot class="ToastRoot"> ... </ToastRoot>
    <ToastViewport />
  </ToastProvider>
</template>
```

```css line=2,3,5,9,15
/* styles.css */
.ToastRoot[data-swipe='move'] {
  transform: translateX(var(--reka-toast-swipe-move-x));
}
.ToastRoot[data-swipe='cancel'] {
  transform: translateX(0);
  transition: transform 200ms ease-out;
}
.ToastRoot[data-swipe='end'] {
  animation: slideRight 100ms ease-out;
}

@keyframes slideRight {
  from {
    transform: translateX(var(--reka-toast-swipe-end-x));
  }
  to {
    transform: translateX(100%);
  }
}
```

## Accessibility

Adheres to the [`aria-live` requirements](https://www.w3.org/TR/wai-aria/#aria-live).

### Sensitivity

Control the sensitivity of the toast for screen readers using the `type` prop.

For toasts that are the result of a user action, choose `foreground`. Toasts generated from background tasks should use `background`.

#### Foreground

Foreground toasts are announced immediately. Assistive technologies may choose to clear previously queued messages when a foreground toast appears. Try to avoid stacking distinct foreground toasts at the same time.

#### Background

Background toasts are announced at the next graceful opportunity, for example, when the screen reader has finished reading its current sentence. They do not clear queued messages so overusing them can be perceived as a laggy user experience for screen reader users when used in response to a user interaction.

```vue line=2,7
<template>
  <ToastRoot type="foreground">
    <ToastDescription>File removed successfully.</ToastDescription>
    <ToastClose>Dismiss</ToastClose>
  </ToastRoot>

  <ToastRoot type="background">
    <ToastDescription>We've just released Reka UI 2.0.</ToastDescription>
    <ToastClose>Dismiss</ToastClose>
  </ToastRoot>
</template>
```

### Alternative action

Use the `altText` prop on the `Action` to instruct an alternative way of actioning the toast to screen reader users.

You can direct the user to a permanent place in your application where they can action it or implement your own custom hotkey logic. If implementing the latter, use `foreground` type to announce immediately and increase the duration to give the user ample time.

```vue line=5,11,13
<template>
  <ToastRoot type="background">
    <ToastTitle>Upgrade Available!</ToastTitle>
    <ToastDescription>We've just released Reka UI 2.0.</ToastDescription>
    <ToastAction alt-text="Goto account settings to upgrade"> Upgrade </ToastAction>
    <ToastClose>Dismiss</ToastClose>
  </ToastRoot>

  <ToastRoot type="foreground" :duration="10000">
    <ToastDescription>File removed successfully.</ToastDescription>
    <ToastAction alt-text="Undo (Alt+U)"> Undo <kbd>Alt</kbd>+<kbd>U</kbd> </ToastAction>
    <ToastClose>Dismiss</ToastClose>
  </ToastRoot>
</template>
```

### Close icon button

When providing an icon (or font icon), remember to label it correctly for screen reader users.

```vue line=4-5
<template>
  <ToastRoot type="foreground">
    <ToastDescription>Saved!</ToastDescription>
    <ToastClose aria-label="Close">
      <span aria-hidden="true">×</span>
    </ToastClose>
  </ToastRoot>
</template>
```

### Keyboard Interactions

## Custom APIs

### Abstract parts

Create your own API by abstracting the primitive parts into your own component.

#### Usage

```vue
<script setup lang="ts">
import Toast from './your-toast.vue'
</script>

<template>
  <Toast title="Upgrade available" content="We've just released Radix 3.0!">
    <button @click="handleUpgrade">Upgrade</button>
  </Toast>
</template>
```

#### Implementation

```vue
// your-toast.vue
<script setup lang="ts">
import { ToastAction, ToastClose, ToastDescription, ToastRoot, ToastTitle } from 'reka-ui'

defineProps<{
  title: string
  content: string
}>()
</script>

<template>
  <ToastRoot>
    <ToastTitle v-if="title">
      {{ title }}
    </ToastTitle>
    <ToastDescription v-if="content">
      {{ content }}
    </ToastDescription>
    <ToastAction as-child alt-text="toast">
      <slot />
    </ToastAction>
    <ToastClose aria-label="Close">
      <span aria-hidden="true">×</span>
    </ToastClose>
  </ToastRoot>
</template>
```

### Imperative API

To add toasts by calling a function, use the [toast manager](/docs/components/toast#toast-manager). The pattern below shows a single toast component instead.

#### Usage

```vue
<script setup lang="ts">
import Toast from './your-toast.vue'

const savedRef = ref<InstanceType<typeof Toast>>()
</script>

<template>
  <div>
    <form @submit="savedRef.publish()">...</form>
    <Toast ref="savedRef"> Saved successfully! </Toast>
  </div>
</template>
```

#### Implementation

```vue
// your-toast.vue
<script setup lang="ts">
import { ToastClose, ToastDescription, ToastRoot, ToastTitle } from 'reka-ui'
import { ref } from 'vue'

const count = ref(0)

function publish() {
  count.value++
}

defineExpose({
  publish,
})
</script>

<template>
  <ToastRoot v-for="index in count" :key="index">
    <ToastDescription>
      <slot />
    </ToastDescription>
    <ToastClose>Dismiss</ToastClose>
  </ToastRoot>
</template>
```
