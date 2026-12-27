<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
import { computed } from 'vue'
import {
  RangeCalendarCell,
  RangeCalendarCellTrigger,
  RangeCalendarGrid,
  RangeCalendarGridBody,
  RangeCalendarGridHead,
  RangeCalendarGridRow,
  RangeCalendarHeadCell,
  RangeCalendarHeader,
  RangeCalendarHeading,
  RangeCalendarNext,
  RangeCalendarPrev,
  RangeCalendarRoot,
  type DateRange,
} from 'reka-ui'
import { parseIsoRange, serializeRange, type IsoDateRange } from '@/lib/dates'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: IsoDateRange
    locale?: string
    disabled?: boolean
    class?: string
  }>(),
  {
    disabled: false,
  },
)

const resolvedLocale = useAdminLocale(() => props.locale)

const emit = defineEmits<{
  'update:modelValue': [value: IsoDateRange]
}>()

const parsedRange = computed(() => parseIsoRange(props.modelValue))

function onUpdate(val: DateRange) {
  emit('update:modelValue', serializeRange(val))
}
</script>

<template>
  <RangeCalendarRoot
    v-slot="{ weekDays, grid }"
    :model-value="parsedRange"
    :locale="resolvedLocale"
    :disabled="disabled"
    :class="
      cn('w-fit rounded-lg border border-border bg-card p-3 text-card-foreground', props.class)
    "
    @update:model-value="onUpdate"
  >
    <RangeCalendarHeader class="mb-2 flex items-center justify-between">
      <RangeCalendarPrev
        aria-label="Previous month"
        class="inline-flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
      >
        <ChevronLeft class="size-4" aria-hidden="true" />
      </RangeCalendarPrev>
      <RangeCalendarHeading class="text-sm font-medium" />
      <RangeCalendarNext
        aria-label="Next month"
        class="inline-flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
      >
        <ChevronRight class="size-4" aria-hidden="true" />
      </RangeCalendarNext>
    </RangeCalendarHeader>

    <RangeCalendarGrid
      v-for="month in grid"
      :key="month.value.toString()"
      class="w-full border-collapse"
    >
      <RangeCalendarGridHead>
        <RangeCalendarGridRow class="grid grid-cols-7">
          <RangeCalendarHeadCell
            v-for="day in weekDays"
            :key="day"
            class="w-8 py-1 text-center text-xs font-medium text-muted-foreground"
          >
            {{ day }}
          </RangeCalendarHeadCell>
        </RangeCalendarGridRow>
      </RangeCalendarGridHead>
      <RangeCalendarGridBody>
        <RangeCalendarGridRow
          v-for="(weekDates, idx) in month.rows"
          :key="`week-${idx}`"
          class="grid grid-cols-7"
        >
          <RangeCalendarCell
            v-for="weekDate in weekDates"
            :key="weekDate.toString()"
            :value="weekDate"
            class="p-0.5 text-center"
          >
            <RangeCalendarCellTrigger
              :value="weekDate"
              :month="month.value"
              class="inline-flex size-8 items-center justify-center rounded-md text-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[highlighted]:bg-accent data-[today]:border data-[today]:border-primary data-[outside-view]:text-muted-foreground/40 data-[disabled]:pointer-events-none data-[disabled]:opacity-40 cursor-pointer"
            />
          </RangeCalendarCell>
        </RangeCalendarGridRow>
      </RangeCalendarGridBody>
    </RangeCalendarGrid>
  </RangeCalendarRoot>
</template>
