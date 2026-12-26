<template>
  <div class="grid gap-5 lg:grid-cols-3">
    <div class="space-y-5 lg:col-span-2">
      <slot />
    </div>
    <div v-if="$slots.sidebar" class="space-y-5">
      <slot name="sidebar" />
    </div>
  </div>
</template>
