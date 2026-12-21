---
url: /docs/components/pagination.md
description: Displays data in paged format and provides navigation between pages.
---

# Pagination

## Features

## Installation

Install the component from your command line.

### Anatomy

Import all parts and piece them together.

```vue
<script setup>
import {
  PaginationEllipsis,
  PaginationFirst,
  PaginationLast,
  PaginationList,
  PaginationListItem,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from 'reka-ui'
</script>

<template>
  <PaginationRoot>
    <PaginationList v-slot="{ items }">
      <PaginationFirst />
      <PaginationPrev />
      <template v-for="(page, index) in items">
        <PaginationListItem v-if="page.type === 'page'" :key="index" />
        <PaginationEllipsis v-else :key="page.type" :index="index"> &#8230; </PaginationEllipsis>
      </template>
      <PaginationNext />
      <PaginationLast />
    </PaginationList>
  </PaginationRoot>
</template>
```

## API Reference

### Root

Contains all of the paginations parts.

**Props**

| Name           | Description                                                                                                                                                                                                                                             | Type                 | Required | Default |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`           | The element or component this component should render as. Can be overwritten by asChild.                                                                                                                                                                | `AsTag \| Component` | No       | `"nav"` |
| `asChild`      | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details.                                                                                                       | `boolean`            | No       | -       |
| `clampPage`    | When true, keeps the page within the page count. If total or itemsPerPage drops below the current page, the page moves to the last page and update:page is emitted. A total of 0 resets the page to 1, so keep the previous total while new data loads. | `boolean`            | No       | -       |
| `defaultPage`  | The value of the page that should be active when initially rendered. Use when you do not need to control the value state.                                                                                                                               | `number`             | No       | `1`     |
| `disabled`     | When true, prevents the user from interacting with item                                                                                                                                                                                                 | `boolean`            | No       | -       |
| `itemsPerPage` | Number of items per page                                                                                                                                                                                                                                | `number`             | Yes      | -       |
| `page`         | The controlled value of the current page. Can be binded as v-model:page.                                                                                                                                                                                | `number`             | No       | -       |
| `showEdges`    | When true, always show first page, last page, and ellipsis                                                                                                                                                                                              | `boolean`            | No       | `false` |
| `siblingCount` | Number of sibling should be shown around the current page                                                                                                                                                                                               | `number`             | No       | `2`     |
| `total`        | Number of items in your list                                                                                                                                                                                                                            | `number`             | No       | `0`     |

**Events**

| Name          | Description                                      | Type              |
| ------------- | ------------------------------------------------ | ----------------- |
| `update:page` | Event handler called when the page value changes | `[value: number]` |

**Slots**

| Name        | Description        | Type     |
| ----------- | ------------------ | -------- |
| `page`      | Current page state | `number` |
| `pageCount` | Number of pages    | `number` |

### List

Used to show the list of pages. It also makes pagination accessible to assistive technologies.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

**Slots**

| Name    | Description | Type                                                        |
| ------- | ----------- | ----------------------------------------------------------- |
| `items` | Pages item  | `{ type: "ellipsis"; } \| { type: "page"; value: number; }` |

### Item

Used to render the button that changes the current page.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |
| `value`   | Value for the page                                                                                                                                | `number`             | Yes      | -          |

### Ellipsis

Placeholder element when the list is long, and only a small amount of `siblingCount` was set and `showEdges` was set to `true`.

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"div"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -       |

### First

Triggers that set the page value to 1

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

### Prev

Triggers that set the page value to the previous page

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

### Next

Triggers that set the page value to the next page

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

### Last

Triggers that set the page value to the last page

**Props**

| Name      | Description                                                                                                                                       | Type                 | Required | Default    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------- |
| `as`      | The element or component this component should render as. Can be overwritten by asChild.                                                          | `AsTag \| Component` | No       | `"button"` |
| `asChild` | Change the default rendered element for the one passed as a child, merging their props and behavior. Read our Composition guide for more details. | `boolean`            | No       | -          |

## Examples

### With ellipsis

You can add `PaginationEllipsis` as a visual cue for more previous and after items.

```vue line=10,14
<script setup lang="ts">
import { PaginationEllipsis, PaginationList, PaginationListItem, PaginationRoot } from 'reka-ui'
</script>

<template>
  <PaginationRoot>
    <PaginationList v-slot="{ items }">
      <template v-for="(page, index) in items">
        <PaginationListItem v-if="page.type === 'page'" :key="index" />
        <PaginationEllipsis v-else :key="page.type" :index="index"> &#8230; </PaginationEllipsis>
      </template>
    </PaginationList>
  </PaginationRoot>
</template>
```

### With first/last button

You can add `PaginationFirst` to allow user to navigate to first page, or `PaginationLast` to navigate to last page.

```vue line=8,10
<script setup lang="ts">
import {
  PaginationFirst,
  PaginationLast,
  PaginationList,
  PaginationListItem,
  PaginationRoot,
} from 'reka-ui'
</script>

<template>
  <PaginationRoot>
    <PaginationList>
      <PaginationFirst />
      ...
      <PaginationLast />
    </PaginationList>
  </PaginationRoot>
</template>
```

### Control page programmatically

You can control the current page by passing it a reactive value.

```vue line=6,10,11
<script setup lang="ts">
import { PaginationRoot } from 'reka-ui'
import { ref } from 'vue'
import { Select } from './custom-select'

const currentPage = ref(1)
</script>

<template>
  <Select v-model="currentPage" />
  <PaginationRoot v-model:page="currentPage"> ... </PaginationRoot>
</template>
```

### Keep the page within the page count

When `total` or `itemsPerPage` shrinks, for example after filtering a list, the current page can end up past the last page. Set `clampPage` to move it to the last page and emit `update:page`.

A `total` of `0` resets the page to `1`, so keep the previous `total` while new data loads.

```vue line=10
<script setup lang="ts">
import { PaginationRoot } from 'reka-ui'
import { ref } from 'vue'

const currentPage = ref(10)
const total = ref(100)
</script>

<template>
  <PaginationRoot v-model:page="currentPage" :total="total" :items-per-page="10" clamp-page>
    ...
  </PaginationRoot>
</template>
```

## Accessibility

`PaginationRoot` renders a `<nav>` landmark named `pagination`. Give it your own name with `aria-label` or `aria-labelledby`, for example when a page has more than one pagination.

```vue
<template>
  <PaginationRoot aria-label="Search results pages"> … </PaginationRoot>
</template>
```

A `PaginationEllipsis` that only holds `…` or an icon is hidden from assistive technology. One with its own text or a focusable element is left as it is.

## Keyboard Interactions
