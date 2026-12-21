<script setup lang="ts">
import { Plus, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/cn'

export interface ConditionFieldOption {
  value: string
  label: string
}

export interface ConditionRule {
  id: string
  field: string
  operator: string
  value: string
}

export interface ConditionGroup {
  logic: 'and' | 'or'
  rules: ConditionRule[]
}

const props = withDefaults(
  defineProps<{
    modelValue: ConditionGroup
    fields: ConditionFieldOption[]
    operators?: ConditionFieldOption[]
    disabled?: boolean
    class?: string
  }>(),
  {
    operators: () => [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Does not equal' },
      { value: 'contains', label: 'Contains' },
      { value: 'gt', label: 'Greater than' },
      { value: 'lt', label: 'Less than' },
    ],
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: ConditionGroup]
}>()

function setLogic(logic: string) {
  emit('update:modelValue', {
    ...props.modelValue,
    logic: logic === 'or' ? 'or' : 'and',
  })
}

function addRule() {
  const newRule: ConditionRule = {
    id: `rule-${Date.now()}-${props.modelValue.rules.length}`,
    field: props.fields[0]?.value ?? '',
    operator: props.operators[0]?.value ?? 'equals',
    value: '',
  }
  emit('update:modelValue', {
    ...props.modelValue,
    rules: [...props.modelValue.rules, newRule],
  })
}

function updateRule(id: string, patch: Partial<ConditionRule>) {
  emit('update:modelValue', {
    ...props.modelValue,
    rules: props.modelValue.rules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
  })
}

function removeRule(id: string) {
  emit('update:modelValue', {
    ...props.modelValue,
    rules: props.modelValue.rules.filter((r) => r.id !== id),
  })
}
</script>

<template>
  <div :class="cn('space-y-3 rounded-lg border border-border bg-card p-4', props.class)">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2 text-sm">
        <span class="text-muted-foreground">Match</span>
        <div class="w-28">
          <Select
            :model-value="modelValue.logic"
            :disabled="disabled"
            @update:model-value="setLogic"
          >
            <SelectTrigger aria-label="Condition logic">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="and">All (AND)</SelectItem>
              <SelectItem value="or">Any (OR)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <span class="text-muted-foreground">of the following rules</span>
      </div>

      <Button variant="outline" size="sm" :disabled="disabled" @click="addRule">
        <Plus class="h-3.5 w-3.5" aria-hidden="true" />
        Add Rule
      </Button>
    </div>

    <div
      v-if="modelValue.rules.length === 0"
      class="rounded-md border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground"
    >
      No conditions configured. Add a rule to filter items.
    </div>

    <div v-else class="space-y-2">
      <div
        v-for="rule in modelValue.rules"
        :key="rule.id"
        class="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]"
      >
        <Select
          :model-value="rule.field"
          :disabled="disabled"
          @update:model-value="updateRule(rule.id, { field: $event })"
        >
          <SelectTrigger aria-label="Condition field">
            <SelectValue placeholder="Field" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="f in fields" :key="f.value" :value="f.value">
              {{ f.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          :model-value="rule.operator"
          :disabled="disabled"
          @update:model-value="updateRule(rule.id, { operator: $event })"
        >
          <SelectTrigger aria-label="Condition operator">
            <SelectValue placeholder="Operator" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="op in operators" :key="op.value" :value="op.value">
              {{ op.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Input
          :model-value="rule.value"
          :disabled="disabled"
          aria-label="Condition value"
          placeholder="Value..."
          @update:model-value="updateRule(rule.id, { value: $event })"
        />

        <Button
          variant="ghost"
          size="icon"
          :disabled="disabled"
          aria-label="Remove rule"
          @click="removeRule(rule.id)"
        >
          <Trash2 class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </Button>
      </div>
    </div>
  </div>
</template>
