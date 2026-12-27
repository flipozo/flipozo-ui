<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { computed } from 'vue'
import { TimeFieldInput, TimeFieldRoot, type TimeValue } from 'reka-ui'
import { getLocalTimeZone, setFields, today, toPlainDateTime } from 'reka-ui/date'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    disabled?: boolean
    locale?: string
    id?: string
    class?: string
  }>(),
  {
    disabled: false,
  },
)

const resolvedLocale = useAdminLocale(() => props.locale)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const parsedValue = computed<TimeValue | undefined>(() => {
  if (!props.modelValue) return undefined
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(props.modelValue.trim())
  if (!match) return undefined
  const hour = Number(match[1])
  const minute = Number(match[2])
  const second = match[3] ? Number(match[3]) : 0
  const millisecond = match[4] ? Number(match[4].padEnd(3, '0')) : 0
  if (hour > 23 || minute > 59 || second > 59) return undefined
  try {
    return setFields(toPlainDateTime(today(getLocalTimeZone())), {
      hour,
      minute,
      second,
      millisecond,
    })
  } catch {
    return undefined
  }
})

function onUpdate(val: TimeValue | undefined) {
  if (!val) {
    emit('update:modelValue', '')
    return
  }
  const h = String(val.hour).padStart(2, '0')
  const m = String(val.minute).padStart(2, '0')
  const s = String(val.second ?? 0).padStart(2, '0')
  const ms = val.millisecond ?? 0
  const fraction = ms ? '.' + String(ms).padStart(3, '0') : ''
  emit('update:modelValue', s !== '00' || ms ? `${h}:${m}:${s}${fraction}` : `${h}:${m}`)
}
</script>

<template>
  <TimeFieldRoot
    :id="id"
    v-slot="{ segments }"
    :model-value="parsedValue"
    :disabled="disabled"
    :locale="resolvedLocale"
    :class="
      cn(
        'flex h-9 w-full items-center gap-0.5 rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground focus-within:ring-2 focus-within:ring-ring',
        disabled && 'cursor-not-allowed opacity-50',
        props.class,
      )
    "
    @update:model-value="onUpdate"
  >
    <template v-for="item in segments" :key="item.part">
      <TimeFieldInput
        v-if="item.part === 'literal'"
        :part="item.part"
        class="text-muted-foreground"
      >
        {{ item.value }}
      </TimeFieldInput>
      <TimeFieldInput
        v-else
        :part="item.part"
        class="rounded px-0.5 tabular-nums focus:bg-accent focus:outline-none"
      >
        {{ item.value }}
      </TimeFieldInput>
    </template>
  </TimeFieldRoot>
</template>
