<script setup lang="ts">
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FormField } from '@/components/admin'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import type { BuilderRow } from '../types'

defineProps<{
  open: boolean
  row: BuilderRow | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  updateRow: [patch: Partial<BuilderRow>]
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
          <Switch
            :model-value="row.visibleDesktop"
            @update:model-value="emit('updateRow', { visibleDesktop: Boolean($event) })"
          />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-foreground">Visible on mobile</span>
          <Switch
            :model-value="row.visibleMobile"
            @update:model-value="emit('updateRow', { visibleMobile: Boolean($event) })"
          />
        </div>
        <div v-if="'borderTop' in row" class="flex items-center justify-between">
          <span class="text-sm font-medium text-foreground">Top border</span>
          <Switch
            :model-value="Boolean(row.borderTop)"
            @update:model-value="emit('updateRow', { borderTop: Boolean($event) })"
          />
        </div>
        <div v-if="'borderBottom' in row" class="flex items-center justify-between">
          <span class="text-sm font-medium text-foreground">Bottom border</span>
          <Switch
            :model-value="Boolean(row.borderBottom)"
            @update:model-value="emit('updateRow', { borderBottom: Boolean($event) })"
          />
        </div>
        <FormField v-if="typeof row.height === 'number'" v-slot="{ id }" label="Height (px)">
          <Input
            :id="id"
            :model-value="row.height"
            type="number"
            @update:model-value="emit('updateRow', { height: Number($event) })"
          />
        </FormField>
        <FormField v-slot="{ id }" label="Background color">
          <div class="flex items-center gap-2">
            <input
              :value="row.background"
              type="color"
              class="h-9 w-10 cursor-pointer rounded border border-border bg-card p-0.5"
              @input="emit('updateRow', { background: ($event.target as HTMLInputElement).value })"
            />
            <Input
              :id="id"
              :model-value="row.background"
              @update:model-value="emit('updateRow', { background: String($event) })"
            />
          </div>
        </FormField>
        <FormField v-slot="{ id }" label="Text color">
          <div class="flex items-center gap-2">
            <input
              :value="row.textColor"
              type="color"
              class="h-9 w-10 cursor-pointer rounded border border-border bg-card p-0.5"
              @input="emit('updateRow', { textColor: ($event.target as HTMLInputElement).value })"
            />
            <Input
              :id="id"
              :model-value="row.textColor"
              @update:model-value="emit('updateRow', { textColor: String($event) })"
            />
          </div>
        </FormField>
      </div>
      <DialogFooter>
        <Button @click="emit('update:open', false)">Done</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
