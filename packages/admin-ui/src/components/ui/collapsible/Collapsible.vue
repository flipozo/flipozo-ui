<script setup lang="ts">
import { CollapsibleRoot } from 'reka-ui'

const open = defineModel<boolean>('open')
defineProps<{ defaultOpen?: boolean; disabled?: boolean; class?: string }>()
</script>

<template>
  <CollapsibleRoot
    v-model:open="open"
    :default-open="defaultOpen"
    :disabled="disabled"
    :class="$props.class"
  >
    <slot />
  </CollapsibleRoot>
</template>
