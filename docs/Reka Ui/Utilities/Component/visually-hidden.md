---
url: /docs/utilities/visually-hidden.md
description: Hides content from the screen in an accessible way.
---

# Visually Hidden

## Anatomy

Import the component.

```vue
<script setup lang="ts">
import { VisuallyHidden } from 'reka-ui'
</script>

<template>
  <VisuallyHidden>
    <slot />
  </VisuallyHidden>
</template>
```

## Basic example

Use the visually hidden primitive.

```vue
<script setup lang="ts">
import { GearIcon } from '@radix-icons/vue'
import { VisuallyHidden } from 'reka-ui'
</script>

<template>
  <button>
    <GearIcon />
    <VisuallyHidden>Settings</VisuallyHidden>
  </button>
</template>
```

## API Reference

### Root

Anything you put inside this component will be hidden from the screen but will be announced by screen readers.

**Props**

| Name      | Description                                                                                                                                                                                                                                                                                                                                                     | Type                            | Required | Default       |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | -------- | ------------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                                                        | `AsTag \| Component`            | No       | `"span"`      |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                                                               | `boolean`                       | No       | -             |
| `feature` | How the content is hidden. focusable (default): hidden visually only. The content stays in the accessibility tree, so slotted text is announced and can label its parent, and it keeps whatever focusability it has. fully-hidden: also removed from the accessibility tree (aria-hidden="true") and the tab order (tabindex="-1"). Use for hidden form inputs. | `"focusable" \| "fully-hidden"` | No       | `"focusable"` |

## Accessibility

This is useful in certain scenarios as an alternative to traditional labelling with `aria-label` or `aria-labelledby`.
