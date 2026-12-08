<script setup lang="ts">
import { computed } from 'vue'
import { getLocalTimeZone, parseStringToDateValue, today, type DateValue } from 'reka-ui/date'
import {
  DatePickerCalendar,
  DatePickerCell,
  DatePickerCellTrigger,
  DatePickerContent,
  DatePickerField,
  DatePickerGrid,
  DatePickerGridBody,
  DatePickerGridHead,
  DatePickerGridRow,
  DatePickerHeadCell,
  DatePickerHeader,
  DatePickerHeading,
  DatePickerInput,
  DatePickerNext,
  DatePickerPrev,
  DatePickerRoot,
  DatePickerTrigger,
} from 'reka-ui'
import { Calendar, ChevronLeft, ChevronRight } from '@lucide/vue'
import { cn } from '@/lib/cn'

export interface DatePickerProps {
  modelValue?: string
  disabled?: boolean
  locale?: string
  id?: string
  class?: string
}

const props = withDefaults(defineProps<DatePickerProps>(), {
  disabled: false,
  locale: 'en-US',
})

const emit = defineEmits<{
  'update:modelValue': [value: string | undefined]
}>()

const parsedValue = computed<DateValue | undefined>(() => {
  if (!props.modelValue) return undefined
  try {
    return parseStringToDateValue(props.modelValue, today(getLocalTimeZone()))
  } catch {
    return undefined
  }
})

function onUpdate(val: DateValue | undefined) {
  emit('update:modelValue', val ? val.toString() : undefined)
}
</script>

<template>
  <DatePickerRoot
    :id="id"
    :model-value="parsedValue"
    :disabled="disabled"
    :locale="locale"
    @update:model-value="onUpdate"
  >
    <DatePickerField
      v-slot="{ segments }"
      :class="
        cn(
          'flex h-9 w-full items-center justify-between rounded-md border border-input bg-card px-3 py-1.5 text-sm text-foreground shadow-2xs focus-within:ring-2 focus-within:ring-ring',
          disabled && 'cursor-not-allowed opacity-50',
          props.class,
        )
      "
    >
      <div class="flex items-center gap-0.5">
        <template v-for="item in segments" :key="item.part">
          <DatePickerInput
            v-if="item.part === 'literal'"
            :part="item.part"
            class="text-muted-foreground"
          >
            {{ item.value }}
          </DatePickerInput>
          <DatePickerInput
            v-else
            :part="item.part"
            class="rounded px-0.5 tabular-nums focus:bg-accent focus:text-accent-foreground focus:outline-none"
          >
            {{ item.value }}
          </DatePickerInput>
        </template>
      </div>
      <DatePickerTrigger
        aria-label="Open calendar"
        class="ml-2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
      >
        <Calendar class="h-4 w-4" aria-hidden="true" />
      </DatePickerTrigger>
    </DatePickerField>

    <DatePickerContent
      :side-offset="4"
      class="z-50 rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-md"
    >
      <DatePickerCalendar v-slot="{ weekDays, grid }">
        <DatePickerHeader class="mb-2 flex items-center justify-between">
          <DatePickerPrev
            aria-label="Previous month"
            class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
          >
            <ChevronLeft class="h-4 w-4" aria-hidden="true" />
          </DatePickerPrev>
          <DatePickerHeading class="text-sm font-medium" />
          <DatePickerNext
            aria-label="Next month"
            class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
          >
            <ChevronRight class="h-4 w-4" aria-hidden="true" />
          </DatePickerNext>
        </DatePickerHeader>

        <DatePickerGrid v-for="month in grid" :key="month.value.toString()" class="w-full border-collapse">
          <DatePickerGridHead>
            <DatePickerGridRow class="grid grid-cols-7">
              <DatePickerHeadCell
                v-for="day in weekDays"
                :key="day"
                class="w-8 py-1 text-center text-xs font-medium text-muted-foreground"
              >
                {{ day }}
              </DatePickerHeadCell>
            </DatePickerGridRow>
          </DatePickerGridHead>
          <DatePickerGridBody>
            <DatePickerGridRow
              v-for="(weekDates, idx) in month.rows"
              :key="`week-${idx}`"
              class="grid grid-cols-7"
            >
              <DatePickerCell
                v-for="weekDate in weekDates"
                :key="weekDate.toString()"
                :value="weekDate"
                class="p-0.5 text-center"
              >
                <DatePickerCellTrigger
                  :value="weekDate"
                  :month="month.value"
                  class="inline-flex h-8 w-8 items-center justify-center rounded-md text-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[today]:border data-[today]:border-primary data-[outside-view]:text-muted-foreground/40 data-[disabled]:pointer-events-none data-[disabled]:opacity-40 cursor-pointer"
                />
              </DatePickerCell>
            </DatePickerGridRow>
          </DatePickerGridBody>
        </DatePickerGrid>
      </DatePickerCalendar>
    </DatePickerContent>
  </DatePickerRoot>
</template>
