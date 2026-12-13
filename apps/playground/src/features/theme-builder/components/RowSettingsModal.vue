<script setup lang="ts">
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FormField,
  Input,
  Switch,
} from '@flipozo/admin-ui'
import type { BuilderRow } from '../types'

defineProps<{
  open: boolean
  row: BuilderRow | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-md">
      <DialogHeader>
        <DialogTitle>{{ row?.name }} settings</DialogTitle>
      </DialogHeader>
      <div v-if="row" class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-foreground">Visible on desktop</span>
          <Switch v-model="row.visibleDesktop" />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-foreground">Visible on mobile</span>
          <Switch v-model="row.visibleMobile" />
        </div>
        <div v-if="'borderTop' in row" class="flex items-center justify-between">
          <span class="text-sm font-medium text-foreground">Top border</span>
          <Switch v-model="row.borderTop as boolean" />
        </div>
        <div v-if="'borderBottom' in row" class="flex items-center justify-between">
          <span class="text-sm font-medium text-foreground">Bottom border</span>
          <Switch v-model="row.borderBottom as boolean" />
        </div>
        <FormField v-if="typeof row.height === 'number'" v-slot="{ id }" label="Height (px)">
          <Input :id="id" v-model.number="row.height" type="number" />
        </FormField>
        <FormField v-slot="{ id }" label="Background color">
          <div class="flex items-center gap-2">
            <input v-model="row.background" type="color" class="h-9 w-10 cursor-pointer rounded border border-border bg-card p-0.5" />
            <Input :id="id" v-model="row.background" />
          </div>
        </FormField>
        <FormField v-slot="{ id }" label="Text color">
          <div class="flex items-center gap-2">
            <input v-model="row.textColor" type="color" class="h-9 w-10 cursor-pointer rounded border border-border bg-card p-0.5" />
            <Input :id="id" v-model="row.textColor" />
          </div>
        </FormField>
      </div>
      <DialogFooter>
        <Button @click="emit('update:open', false)">Done</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
