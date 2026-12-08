<script setup lang="ts">
import { computed } from 'vue'
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
} from 'reka-ui'
import { getLocalTimeZone, parseStringToDateValue, today, type DateValue } from 'reka-ui/date'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { cn } from '@/lib/cn'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    locale?: string
    disabled?: boolean
    class?: string
  }>(),
  {
    locale: 'en-US',
    disabled: false,
  },
)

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
</script>

<template>
  <CalendarRoot
    v-slot="{ weekDays, grid }"
    :model-value="parsedValue"
    :locale="locale"
    :disabled="disabled"
    :class="cn('w-fit rounded-lg border border-border bg-card p-3 text-card-foreground', props.class)"
    @update:model-value="emit('update:modelValue', $event ? $event.toString() : undefined)"
  >
    <CalendarHeader class="mb-2 flex items-center justify-between">
      <CalendarPrev
        aria-label="Previous month"
        class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
      >
        <ChevronLeft class="h-4 w-4" aria-hidden="true" />
      </CalendarPrev>
      <CalendarHeading class="text-sm font-medium" />
      <CalendarNext
        aria-label="Next month"
        class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
      >
        <ChevronRight class="h-4 w-4" aria-hidden="true" />
      </CalendarNext>
    </CalendarHeader>

    <CalendarGrid v-for="month in grid" :key="month.value.toString()" class="w-full border-collapse">
      <CalendarGridHead>
        <CalendarGridRow class="grid grid-cols-7">
          <CalendarHeadCell
            v-for="day in weekDays"
            :key="day"
            class="w-8 py-1 text-center text-xs font-medium text-muted-foreground"
          >
            {{ day }}
          </CalendarHeadCell>
        </CalendarGridRow>
      </CalendarGridHead>
      <CalendarGridBody>
        <CalendarGridRow
          v-for="(weekDates, idx) in month.rows"
          :key="`week-${idx}`"
          class="grid grid-cols-7"
        >
          <CalendarCell
            v-for="weekDate in weekDates"
            :key="weekDate.toString()"
            :value="weekDate"
            class="p-0.5 text-center"
          >
            <CalendarCellTrigger
              :value="weekDate"
              :month="month.value"
              class="inline-flex h-8 w-8 items-center justify-center rounded-md text-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[today]:border data-[today]:border-primary data-[outside-view]:text-muted-foreground/40 data-[disabled]:pointer-events-none data-[disabled]:opacity-40 cursor-pointer"
            />
          </CalendarCell>
        </CalendarGridRow>
      </CalendarGridBody>
    </CalendarGrid>
  </CalendarRoot>
</template>
