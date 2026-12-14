<script setup lang="ts">
import { ToastProvider, ToastViewport } from 'reka-ui'
import { useToast } from '@/composables/useToast'
import ToastItem from './ToastItem.vue'

const { toasts, dismiss } = useToast()
</script>

<template>
  <ToastProvider>
    <ToastItem v-for="item in toasts" :key="item.id" :toast="item" @dismiss="dismiss" />
    <ToastViewport
      aria-label="Notifications"
      class="pointer-events-none fixed top-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-[330px] flex-col gap-2.5 outline-none"
    />
  </ToastProvider>
</template>
