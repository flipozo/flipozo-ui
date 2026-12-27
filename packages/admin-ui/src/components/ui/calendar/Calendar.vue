<script setup lang="ts">
import { useAdminLocale } from '@/composables/useAdminLocale'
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
import { parseIsoDate } from '@/lib/dates'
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
    disabled: false,
  },
)

const resolvedLocale = useAdminLocale(() => props.locale)

const emit = defineEmits<{
  'update:modelValue': [value: string | undefined]
}>()

const parsedValue = computed(() => parseIsoDate(props.modelValue))
</script>

<template>
  <CalendarRoot
    v-slot="{ weekDays, grid }"
    :model-value="parsedValue"
    :locale="resolvedLocale"
    :disabled="disabled"
    :class="
      cn('w-fit rounded-lg border border-border bg-card p-3 text-card-foreground', props.class)
    "
    @update:model-value="emit('update:modelValue', $event ? $event.toString() : undefined)"
  >
    <CalendarHeader class="mb-2 flex items-center justify-between">
      <CalendarPrev
        aria-label="Previous month"
        class="inline-flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
      >
        <ChevronLeft class="size-4" aria-hidden="true" />
      </CalendarPrev>
      <CalendarHeading class="text-sm font-medium" />
      <CalendarNext
        aria-label="Next month"
        class="inline-flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
      >
        <ChevronRight class="size-4" aria-hidden="true" />
      </CalendarNext>
    </CalendarHeader>

    <CalendarGrid
      v-for="month in grid"
      :key="month.value.toString()"
      class="w-full border-collapse"
    >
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
              class="inline-flex size-8 items-center justify-center rounded-md text-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[today]:border data-[today]:border-primary data-[outside-view]:text-muted-foreground/40 data-[disabled]:pointer-events-none data-[disabled]:opacity-40 cursor-pointer"
            />
          </CalendarCell>
        </CalendarGridRow>
      </CalendarGridBody>
    </CalendarGrid>
  </CalendarRoot>
</template>
