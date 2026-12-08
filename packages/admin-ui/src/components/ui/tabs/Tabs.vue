<script setup lang="ts">
import { TabsRoot } from 'reka-ui'

const modelValue = defineModel<string>()
defineProps<{ defaultValue?: string; class?: string }>()
</script>

<template>
  <TabsRoot v-model="modelValue" :default-value="defaultValue" :class="$props.class">
    <slot />
  </TabsRoot>
</template>
