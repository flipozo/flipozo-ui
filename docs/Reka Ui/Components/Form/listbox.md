---
url: /docs/components/listbox.md
description: A control that allows the user to toggle between checked and not checked.
---

# Listbox

## Features

## Installation

Install the component from your command line.

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import {
  ListboxContent,
  ListboxFilter,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxRoot,
  ListboxVirtualizer,
} from 'reka-ui'
</script>

<template>
  <ListboxRoot>
    <ListboxFilter />

    <ListboxContent>
      <ListboxItem>
        <ListboxItemIndicator />
      </ListboxItem>

      <!-- or with group -->
      <ListboxGroup>
        <ListboxGroupLabel />
        <ListboxItem>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxGroup>

      <!-- or with virtual -->
      <ListboxVirtualizer>
        <ListboxItem>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxVirtualizer>
    </ListboxContent>
  </ListboxRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a listbox. An `input` will also render when used within a `form` to ensure events propagate correctly.

**Props**

| Name                     | Description                                                                                                                                                                                                                                                                                                                                                                                                                            | Type                                                              | Required | Default      |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------- | ------------ |
| `as`                     | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                                                                                                                                                                                               | `AsTag \| Component`                                              | No       | `"div"`      |
| `asChild`                | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                                                                                                                                                                                                      | `boolean`                                                         | No       | -            |
| `by`                     | Use this to compare objects by a particular field, or pass your own comparison function for complete control over how objects are compared.                                                                                                                                                                                                                                                                                            | `string \| ((a: AcceptableValue, b: AcceptableValue) => boolean)` | No       | -            |
| `defaultValue`           | The value of the listbox when initially rendered. Use when you do not need to control the state of the Listbox                                                                                                                                                                                                                                                                                                                         | `AcceptableValue \| AcceptableValue[]`                            | No       | -            |
| `dir`                    | The reading direction of the listbox when applicable. If omitted, inherits globally from ConfigProvider or assumes LTR (left-to-right) reading mode.                                                                                                                                                                                                                                                                                   | `"ltr" \| "rtl"`                                                  | No       | -            |
| `disabled`               | When true, prevents the user from interacting with listbox                                                                                                                                                                                                                                                                                                                                                                             | `boolean`                                                         | No       | -            |
| `highlightOnHover`       | When true, hover over item will trigger highlight                                                                                                                                                                                                                                                                                                                                                                                      | `boolean`                                                         | No       | -            |
| `keepFocusOnValueChange` | When true, a programmatic modelValue change made while focus is outside the listbox (e.g. on a text input) highlights the selected item without focusing it or scrolling the page to it, so focus stays where it is. A virtualized list still scrolls its own viewport to the item. When focus is already inside the listbox, focus follows the new highlight as usual. User interaction (click, keyboard, typeahead) is not affected. | `boolean`                                                         | No       | -            |
| `loop`                   | When true, keyboard navigation will loop from last item to first, and vice versa.                                                                                                                                                                                                                                                                                                                                                      | `boolean`                                                         | No       | -            |
| `max`                    | Maximum number of options the user can select. Only applies when multiple is true. A selection that would go over it (click, Enter, range or select-all) is blocked and emits invalid. 0 means no limit. It does not clamp a modelValue set programmatically.                                                                                                                                                                          | `number`                                                          | No       | `0`          |
| `modelValue`             | The controlled value of the listbox. Can be binded with v-model.                                                                                                                                                                                                                                                                                                                                                                       | `AcceptableValue \| AcceptableValue[]`                            | No       | -            |
| `multiple`               | Whether multiple options can be selected or not.                                                                                                                                                                                                                                                                                                                                                                                       | `boolean`                                                         | No       | -            |
| `name`                   | The name of the field. Submitted with its owning form as part of a name/value pair.                                                                                                                                                                                                                                                                                                                                                    | `string`                                                          | No       | -            |
| `orientation`            | The orientation of the listbox. Mainly so arrow navigation is done accordingly (left & right vs. up & down)                                                                                                                                                                                                                                                                                                                            | `"vertical" \| "horizontal"`                                      | No       | `"vertical"` |
| `required`               | When true, indicates that the user must set the value before the owning form can be submitted.                                                                                                                                                                                                                                                                                                                                         | `boolean`                                                         | No       | -            |
| `selectionBehavior`      | How multiple selection should behave in the collection.                                                                                                                                                                                                                                                                                                                                                                                | `"replace" \| "toggle"`                                           | No       | `"toggle"`   |

**Events**

| Name                | Description                                                                                                                   | Type                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `entryFocus`        | Event handler called when container is being focused. Can be prevented.                                                       | `[event: CustomEvent<any>]`                                |
| `highlight`         | Event handler when highlighted element changes.                                                                               | `[payload: { ref: HTMLElement; value: AcceptableValue; }]` |
| `invalid`           | Event handler called when a selection is blocked because it would go over max. The payload is the first value over the limit. | `[payload: AcceptableValue]`                               |
| `leave`             | Event handler called when the mouse leave the container                                                                       | `[event: Event]`                                           |
| `update:modelValue` | Event handler called when the value changes.                                                                                  | `[value: AcceptableValue]`                                 |

**Slots**

| Name         | Description          | Type                    |
| ------------ | -------------------- | ----------------------- |
| `modelValue` | Current active value | `T \| T[] \| undefined` |

### Filter

Input element to perform filtering.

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

**Slots**

| Name         | Description          | Type                  |
| ------------ | -------------------- | --------------------- |
| `modelValue` | Current input values | `string \| undefined` |

### Content

Contains all the listbox group and items.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### Item

The item component.

**Props**

| Name       | Description                                                                                                                                       | Type                 | Required | Default |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`       | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild`  | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `disabled` | When true, prevents the user from interacting with the item.                                                                                      | `boolean`            | No       | -       |
| `value`    | The value given as data when submitted with a name.                                                                                               | `T`                  | Yes      | -       |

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

Used to group multiple items. use in conjunction with `ListboxGroupLabel` to ensure good accessibility via automatic labelling.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### GroupLabel

Used to render the label of a group. It won't be focusable using arrow keys.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |
| `for`     |                                                                                                                                                   | `string`             | No       | -       |

### Virtualizer

Virtual container to achieve list virtualization.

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

```vue line=12,16,21
<script setup lang="ts">
import { ListboxContent, ListboxFilter, ListboxItem, ListboxRoot } from 'reka-ui'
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
  <ListboxRoot v-model="selectedPeople">
    <ListboxContent>
      <ListboxItem
        v-for="person in people"
        :key="person.id"
        :value="person"
        :disabled="person.unavailable"
      >
        {{ person.name }}
      </ListboxItem>
    </ListboxContent>
  </ListboxRoot>
</template>
```

### Selecting multiple values

The `Listbox` component allows you to select multiple values. You can enable this by providing an array of values instead of a single value.

```vue line=12,18
<script setup lang="ts">
import { ListboxRoot } from 'reka-ui'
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
  <ListboxRoot v-model="selectedPeople" multiple> ... </ListboxRoot>
</template>
```

### Custom filtering

```vue line=13,15-16,21,24
<script setup lang="ts">
import { ListboxContent, ListboxFilter, ListboxItem, ListboxRoot, useFilter } from 'reka-ui'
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
  <ListboxRoot v-model="selectedPeople">
    <ListboxFilter v-model="searchTerm" />
    <ListboxContent>
      <ListboxItem v-for="person in filteredPeople" :key="person.id" :value="person">
        {{ person.name }}
      </ListboxItem>
    </ListboxContent>
  </ListboxRoot>
</template>
```

### Virtual List

Rendering a long list of item can slow down the app, thus using virtualization would significantly improve the performance.

See the [virtualization guide](../guides/virtualization.md) for more general info on virtualization.

```vue line=18-23
<script setup lang="ts">
import {
  ListboxContent,
  ListboxFilter,
  ListboxItem,
  ListboxRoot,
  ListboxVirtualizer,
} from 'reka-ui'
import { ref } from 'vue'

const people = [
  { id: 1, name: 'Durward Reynolds' },
  { id: 2, name: 'Kenton Towne' },
  { id: 3, name: 'Therese Wunsch' },
  { id: 4, name: 'Benedict Kessler' },
  { id: 5, name: 'Katelyn Rohan' },
  // and a lot more
]
</script>

<template>
  <ListboxRoot>
    <ListboxContent>
      <ListboxVirtualizer v-slot="{ option }" :options="people" :text-content="(opt) => opt.name">
        <ListboxItem :value="option">
          {{ person.name }}
        </ListboxItem>
      </ListboxVirtualizer>
    </ListboxContent>
  </ListboxRoot>
</template>
```

### Highlighting an item programmatically

`ListboxRoot` exposes `highlightItem(value, options?)`, which highlights the item with the given value and scrolls it into view. By default it also moves focus to that item. Pass `{ focus: false }` to keep focus where it is, for example on a separate text input that jumps to the first matching item as the user types.

```vue line=12
<script setup lang="ts">
import { ListboxContent, ListboxItem, ListboxRoot } from 'reka-ui'
import { useTemplateRef } from 'vue'

const fruits = ['Apple', 'Banana', 'Blueberry', 'Cherry', 'Grapes']
const listbox = useTemplateRef('listbox')

function onInput(event: Event) {
  const query = (event.target as HTMLInputElement).value.toLowerCase()
  const match = fruits.find((fruit) => fruit.toLowerCase().startsWith(query))
  if (query && match) listbox.value?.highlightItem(match, { focus: false })
}
</script>

<template>
  <input aria-label="Jump to fruit" @input="onInput" />
  <ListboxRoot ref="listbox">
    <ListboxContent>
      <ListboxItem v-for="fruit in fruits" :key="fruit" :value="fruit">
        {{ fruit }}
      </ListboxItem>
    </ListboxContent>
  </ListboxRoot>
</template>
```

### Keeping focus when the value changes

By default, changing `modelValue` from code after mount highlights the selected item and moves focus to it. Set `keepFocusOnValueChange` when the value can change while the user is working elsewhere, for example typing in a text input. If focus is outside the listbox at that moment, the item is highlighted and becomes the tab stop, but focus stays where it is and the page is not scrolled to the listbox. If focus is already inside the listbox, focus follows the new highlight as usual. Clicking, keyboard navigation and typeahead are not affected.

```vue line=22
<script setup lang="ts">
import { ListboxContent, ListboxItem, ListboxRoot } from 'reka-ui'
import { ref } from 'vue'

const fruits = ['Apple', 'Banana', 'Cherry']
const fruit = ref<string>()

// Selects the fruit the user types, while focus stays in the input.
function onInput(event: Event) {
  const query = (event.target as HTMLInputElement).value.toLowerCase()
  fruit.value = fruits.find((f) => f.toLowerCase() === query) ?? fruit.value
}
</script>

<template>
  <input aria-label="Fruit" @input="onInput" />
  <ListboxRoot v-model="fruit" keep-focus-on-value-change>
    <ListboxContent>
      <ListboxItem v-for="item in fruits" :key="item" :value="item">
        {{ item }}
      </ListboxItem>
    </ListboxContent>
  </ListboxRoot>
</template>
```

## Accessibility

Adheres to the [Listbox WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/).

### Keyboard Interactions
