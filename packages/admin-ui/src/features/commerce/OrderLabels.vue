<script setup lang="ts">
import { ref } from 'vue'
import { Pencil, Plus, X } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
const labels = defineModel<string[]>({ default: () => [] })
const editingLabels = ref(false)
const labelInput = ref('')
function addLabel() {
  const val = labelInput.value.trim()
  if (val && !labels.value.includes(val)) {
    labels.value = [...labels.value, val]
  }
  labelInput.value = ''
}

function removeLabel(label: string) {
  labels.value = labels.value.filter((l) => l !== label)
}
</script>
<template>
  <Card>
    <CardHeader class="flex flex-row items-center justify-between border-b border-border/70 pb-3.5">
      <CardTitle class="text-base">Labels</CardTitle>
      <Button
        variant="ghost"
        size="icon"
        class="size-7"
        aria-label="Edit labels"
        @click="editingLabels = !editingLabels"
      >
        <Pencil class="size-3.5 text-muted-foreground" aria-hidden="true" />
      </Button>
    </CardHeader>
    <CardContent class="space-y-3 pt-5">
      <div v-if="editingLabels" class="flex items-center gap-2">
        <Input
          v-model="labelInput"
          aria-label="New label"
          placeholder="Add label..."
          class="h-9"
          @keyup.enter="addLabel"
        />
        <Button variant="outline" size="icon" aria-label="Add label" @click="addLabel">
          <Plus class="size-4" aria-hidden="true" />
        </Button>
      </div>
      <div
        class="min-h-[38px] flex flex-wrap items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5"
      >
        <Badge v-for="lbl in labels" :key="lbl" variant="info" class="gap-1">
          {{ lbl }}
          <button
            type="button"
            class="hover:text-destructive cursor-pointer"
            :aria-label="`Remove label ${lbl}`"
            @click="removeLabel(lbl)"
          >
            <X class="size-3" aria-hidden="true" />
          </button>
        </Badge>
        <span v-if="labels.length === 0" class="text-xs text-muted-foreground">No labels</span>
      </div>
    </CardContent>
  </Card>
</template>
