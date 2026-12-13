import type { DateRange } from 'reka-ui'
import { getLocalTimeZone, parseStringToDateValue, today, type DateValue } from 'reka-ui/date'

export interface IsoDateRange {
  start?: string
  end?: string
}

export function parseIsoDate(value?: string): DateValue | undefined {
  if (!value) return undefined
  try {
    return parseStringToDateValue(value, today(getLocalTimeZone()))
  } catch {
    return undefined
  }
}

export function parseIsoRange(value?: IsoDateRange): DateRange | undefined {
  if (!value?.start && !value?.end) return undefined
  const start = parseIsoDate(value.start)
  const end = parseIsoDate(value.end)
  if ((value.start && !start) || (value.end && !end)) return undefined
  return { start, end }
}

export function serializeRange(value: DateRange): IsoDateRange {
  return { start: value.start?.toString(), end: value.end?.toString() }
}
