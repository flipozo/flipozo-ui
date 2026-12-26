<script setup lang="ts">
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'

const props = defineProps<{
  open: boolean
  saving: boolean
  error: string
  singularLabel: string
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  import: [raw: string]
}>()

const jsonText = ref('')

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) jsonText.value = ''
  },
)
</script>

<template>
  <Dialog :open="open" @update:open="!saving && emit('update:open', $event)">
    <DialogContent class="max-w-lg">
      <DialogHeader>
        <DialogTitle>Import {{ singularLabel }} JSON</DialogTitle>
        <DialogDescription
          >Paste a previously exported {{ singularLabel }} layout JSON schema.</DialogDescription
        >
      </DialogHeader>
      <Textarea v-model="jsonText" :disabled="saving" :rows="10" placeholder="{ ... }" />
      <p v-if="error" role="alert">{{ error }}</p>
      <DialogFooter>
        <Button :disabled="saving" variant="outline" @click="emit('update:open', false)"
          >Cancel</Button
        >
        <Button :loading="saving" :disabled="saving" @click="emit('import', jsonText)"
          >Import</Button
        >
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
