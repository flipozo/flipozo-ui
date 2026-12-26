<script setup lang="ts">
import { ref } from 'vue'
import { Pencil, Check } from '@lucide/vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useDraftField } from '../settings/useSettingsForm'
const props = defineProps<{ orderId: string; notes?: string }>()
const emit = defineEmits<{ save: [value: string, orderId: string] }>()
const editing = ref(false)
const draft = useDraftField(() => props.notes ?? '')
function toggle() {
  if (editing.value) emit('save', draft.value, props.orderId)
  editing.value = !editing.value
}
</script>
<template>
  <Card>
    <CardHeader class="flex flex-row items-center justify-between border-b border-border/70 pb-3.5">
      <CardTitle class="text-base">Notes</CardTitle>
      <Button
        variant="ghost"
        size="icon"
        class="size-7"
        :aria-label="editing ? 'Save notes' : 'Edit notes'"
        @click="toggle"
      >
        <component
          :is="editing ? Check : Pencil"
          class="size-3.5 text-muted-foreground"
          aria-hidden="true"
        />
      </Button>
    </CardHeader>
    <CardContent class="pt-5 text-sm">
      <Textarea
        v-if="editing"
        v-model="draft"
        aria-label="Internal note"
        :rows="3"
        placeholder="Add internal note..."
      />
      <p v-else class="text-muted-foreground">{{ draft || 'No notes' }}</p>
    </CardContent>
  </Card>
</template>
