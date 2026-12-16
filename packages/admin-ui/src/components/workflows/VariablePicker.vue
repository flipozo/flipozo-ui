<script setup lang="ts">
import { computed, ref } from 'vue'
import { Braces, Search } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

export interface VariableOption {
  key: string
  label: string
  description?: string
  group?: string
}

const props = withDefaults(
  defineProps<{
    variables: VariableOption[]
    label?: string
    disabled?: boolean
  }>(),
  {
    label: 'Insert variable',
    disabled: false,
  },
)

const emit = defineEmits<{
  select: [variable: VariableOption]
}>()

const open = ref(false)
const query = ref('')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.variables
  return props.variables.filter(
    (v) =>
      v.key.toLowerCase().includes(q) ||
      v.label.toLowerCase().includes(q) ||
      v.description?.toLowerCase().includes(q),
  )
})

function pick(variable: VariableOption) {
  emit('select', variable)
  open.value = false
  query.value = ''
}
</script>

<template>
  <Popover :open="open" @update:open="open = Boolean($event)">
    <PopoverTrigger as-child>
      <Button variant="outline" size="sm" :disabled="disabled">
        <Braces class="h-3.5 w-3.5" aria-hidden="true" />
        {{ label }}
      </Button>
    </PopoverTrigger>
    <PopoverContent align="start" class="w-72 p-0">
      <div class="border-b border-border p-2">
        <div class="relative">
          <Search
            class="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            v-model="query"
            aria-label="Search variables"
            placeholder="Search variables..."
            class="h-8 pl-8 text-xs"
          />
        </div>
      </div>

      <div v-if="filtered.length === 0" class="px-3 py-4 text-center text-xs text-muted-foreground">
        No matching variables.
      </div>

      <ul v-else class="max-h-60 overflow-y-auto p-1">
        <li v-for="variable in filtered" :key="variable.key">
          <button
            type="button"
            class="flex w-full cursor-pointer flex-col items-start rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-muted"
            @click="pick(variable)"
          >
            <div class="flex w-full items-center justify-between gap-2">
              <span class="text-xs font-medium text-foreground">{{ variable.label }}</span>
              <span class="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                {{ `\{\{${variable.key}\}\}` }}
              </span>
            </div>
            <span v-if="variable.description" class="text-[11px] text-muted-foreground">
              {{ variable.description }}
            </span>
          </button>
        </li>
      </ul>
    </PopoverContent>
  </Popover>
</template>
