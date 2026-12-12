<script setup lang="ts">
import { computed } from 'vue'
import {
  DateRangePickerCalendar,
  DateRangePickerCell,
  DateRangePickerCellTrigger,
  DateRangePickerContent,
  DateRangePickerField,
  DateRangePickerGrid,
  DateRangePickerGridBody,
  DateRangePickerGridHead,
  DateRangePickerGridRow,
  DateRangePickerHeadCell,
  DateRangePickerHeader,
  DateRangePickerHeading,
  DateRangePickerInput,
  DateRangePickerNext,
  DateRangePickerPrev,
  DateRangePickerRoot,
  DateRangePickerTrigger,
  type DateRange,
} from 'reka-ui'
import { getLocalTimeZone, parseStringToDateValue, today } from 'reka-ui/date'
import { Calendar, ChevronLeft, ChevronRight } from '@lucide/vue'
import type { IsoDateRange } from '@/components/ui/range-calendar'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: IsoDateRange
    disabled?: boolean
    locale?: string
    id?: string
    class?: string
  }>(),
  {
    disabled: false,
    locale: 'en-US',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: IsoDateRange]
}>()

const parsedRange = computed<DateRange | undefined>(() => {
  if (!props.modelValue?.start && !props.modelValue?.end) return undefined
  const refDate = today(getLocalTimeZone())
  try {
    return {
      start: props.modelValue.start
        ? parseStringToDateValue(props.modelValue.start, refDate)
        : undefined,
      end: props.modelValue.end
        ? parseStringToDateValue(props.modelValue.end, refDate)
        : undefined,
    }
  } catch {
    return undefined
  }
})

function onUpdate(val: DateRange) {
  emit('update:modelValue', {
    start: val.start ? val.start.toString() : undefined,
    end: val.end ? val.end.toString() : undefined,
  })
}
</script>

<template>
  <DateRangePickerRoot
    :id="id"
    :model-value="parsedRange"
    :disabled="disabled"
    :locale="locale"
    @update:model-value="onUpdate"
  >
    <DateRangePickerField
      v-slot="{ segments }"
      :class="
        cn(
          'flex h-9 w-full items-center justify-between rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground focus-within:ring-2 focus-within:ring-ring',
          disabled && 'cursor-not-allowed opacity-50',
          props.class,
        )
      "
    >
      <div class="flex items-center gap-0.5 overflow-x-auto">
        <template v-for="item in segments.start" :key="`s-${item.part}`">
          <DateRangePickerInput v-if="item.part === 'literal'" type="start" :part="item.part" class="text-muted-foreground">
            {{ item.value }}
          </DateRangePickerInput>
          <DateRangePickerInput v-else type="start" :part="item.part" class="rounded px-0.5 tabular-nums focus:bg-accent focus:outline-none">
            {{ item.value }}
          </DateRangePickerInput>
        </template>
        <span class="mx-1 text-muted-foreground">–</span>
        <template v-for="item in segments.end" :key="`e-${item.part}`">
          <DateRangePickerInput v-if="item.part === 'literal'" type="end" :part="item.part" class="text-muted-foreground">
            {{ item.value }}
          </DateRangePickerInput>
          <DateRangePickerInput v-else type="end" :part="item.part" class="rounded px-0.5 tabular-nums focus:bg-accent focus:outline-none">
            {{ item.value }}
          </DateRangePickerInput>
        </template>
      </div>
      <DateRangePickerTrigger
        aria-label="Open date range calendar"
        class="ml-2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
      >
        <Calendar class="h-4 w-4" aria-hidden="true" />
      </DateRangePickerTrigger>
    </DateRangePickerField>

    <DateRangePickerContent :side-offset="4" class="z-50 rounded-lg border border-border bg-popover p-3 text-popover-foreground">
      <DateRangePickerCalendar v-slot="{ weekDays, grid }">
        <DateRangePickerHeader class="mb-2 flex items-center justify-between">
          <DateRangePickerPrev aria-label="Previous month" class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card hover:bg-muted cursor-pointer">
            <ChevronLeft class="h-4 w-4" aria-hidden="true" />
          </DateRangePickerPrev>
          <DateRangePickerHeading class="text-sm font-medium" />
          <DateRangePickerNext aria-label="Next month" class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card hover:bg-muted cursor-pointer">
            <ChevronRight class="h-4 w-4" aria-hidden="true" />
          </DateRangePickerNext>
        </DateRangePickerHeader>
        <DateRangePickerGrid v-for="month in grid" :key="month.value.toString()" class="w-full border-collapse">
          <DateRangePickerGridHead>
            <DateRangePickerGridRow class="grid grid-cols-7">
              <DateRangePickerHeadCell v-for="day in weekDays" :key="day" class="w-8 py-1 text-center text-xs font-medium text-muted-foreground">
                {{ day }}
              </DateRangePickerHeadCell>
            </DateRangePickerGridRow>
          </DateRangePickerGridHead>
          <DateRangePickerGridBody>
            <DateRangePickerGridRow v-for="(weekDates, idx) in month.rows" :key="`week-${idx}`" class="grid grid-cols-7">
              <DateRangePickerCell v-for="weekDate in weekDates" :key="weekDate.toString()" :value="weekDate" class="p-0.5 text-center">
                <DateRangePickerCellTrigger
                  :value="weekDate"
                  :month="month.value"
                  class="inline-flex h-8 w-8 items-center justify-center rounded-md text-xs hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[today]:border data-[today]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[outside-view]:text-muted-foreground/40 cursor-pointer"
                />
              </DateRangePickerCell>
            </DateRangePickerGridRow>
          </DateRangePickerGridBody>
        </DateRangePickerGrid>
      </DateRangePickerCalendar>
    </DateRangePickerContent>
  </DateRangePickerRoot>
</template>
