<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { TaxonomyGroup } from './types'

withDefaults(
  defineProps<{
    title?: string
    groups: TaxonomyGroup[]
  }>(),
  {
    title: 'Taxonomies',
  },
)

const emit = defineEmits<{
  toggle: [groupKey: string, value: string]
  'create-term': [groupKey: string, value: string]
}>()

defineSlots<{
  extra?: () => unknown
}>()

const creatingKey = ref<string | null>(null)
const draftValue = ref('')

function startCreate(key: string) {
  creatingKey.value = key
  draftValue.value = ''
}

function submitCreate(key: string) {
  const trimmed = draftValue.value.trim()
  if (!trimmed) return
  emit('create-term', key, trimmed)
  draftValue.value = ''
  creatingKey.value = null
}
</script>

<template>
  <Card>
    <CardHeader class="border-b border-border/70 pb-3.5">
      <CardTitle class="text-sm font-medium">{{ title }}</CardTitle>
    </CardHeader>
    <CardContent class="space-y-4 pt-5">
      <div v-for="group in groups" :key="group.key" class="space-y-2">
        <label class="text-sm font-medium text-foreground">{{ group.label }}</label>
        <Popover>
          <PopoverTrigger>
            <button
              type="button"
              class="flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground"
            >
              <span
                :class="group.selected.length === 0 && 'text-muted-foreground'"
                class="truncate"
              >
                {{
                  group.selected.length > 0
                    ? group.selected.join(', ')
                    : (group.placeholder ?? 'Select')
                }}
              </span>
              <ChevronDown class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" class="w-(--reka-popover-trigger-width) p-3">
            <div class="flex flex-col gap-2.5">
              <label
                v-for="option in group.options"
                :key="option"
                class="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground"
              >
                <Checkbox
                  :model-value="group.selected.includes(option)"
                  @update:model-value="emit('toggle', group.key, option)"
                />
                {{ option }}
              </label>
            </div>
          </PopoverContent>
        </Popover>

        <template v-if="group.allowCreate !== false">
          <div v-if="creatingKey === group.key" class="flex items-center gap-2 pt-1">
            <Input
              v-model="draftValue"
              :placeholder="`${group.label} name`"
              class="h-8 text-xs"
              @keydown.enter.prevent="submitCreate(group.key)"
            />
            <Button type="button" size="sm" @click="submitCreate(group.key)">Add</Button>
          </div>
          <div v-else class="flex justify-end">
            <button
              type="button"
              class="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-foreground hover:text-primary"
              @click="startCreate(group.key)"
            >
              <Plus class="size-3.5" aria-hidden="true" />
              {{ group.addLabel ?? `Add ${group.label}` }}
            </button>
          </div>
        </template>
      </div>

      <slot name="extra" />
    </CardContent>
  </Card>
</template>
