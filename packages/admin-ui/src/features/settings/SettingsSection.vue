<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { useSettingsForm } from './useSettingsForm'
const props = defineProps<{
  embedded?: boolean
  saving: boolean
  saveLabel: string
  errors: Record<string, string>
  submit: () => void | (() => void)
}>()
const { form, handleSubmit } = useSettingsForm(props, () => props.submit())
</script>
<template>
  <slot v-if="embedded" />
  <form v-else ref="form" class="space-y-4" @submit.prevent="handleSubmit">
    <slot />
    <div class="flex justify-end">
      <Button type="submit" :loading="saving">{{ saveLabel }}</Button>
    </div>
  </form>
</template>
