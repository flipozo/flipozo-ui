import { mount } from '@vue/test-utils'
import { h, nextTick, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import {
  CalendarRoot,
  DatePickerRoot,
  DateRangePickerRoot,
  RangeCalendarRoot,
  TimeFieldRoot,
} from 'reka-ui'
import {
  AdminUiProvider,
  DatePicker,
  DateRangePicker,
  Calendar,
  RangeCalendar,
  TimeField,
  LineChart,
  BarChart,
  FunnelChart,
  OrderDetailsView,
  TimelineChart,
  type OrderDetailsData,
} from '../src'

const data = [{ label: 'A', value: 1234.5 }]
const order: OrderDetailsData = {
  id: '1',
  orderNumber: '42',
  status: 'Paid',
  createdAt: '2026-01-20',
  subtotal: 1234.5,
  total: 1234.5,
  shipping: 0,
  items: [],
  customer: { name: 'Sample', email: 'test@example.org' },
}
const config = { appName: 'Store', navigation: [], storageKey: 'locale-test' }

describe('dashboard locale', () => {
  it('updates controls, order dates and amounts, charts and percentages together', async () => {
    const locale = ref('de-DE')
    const date = new Date(2026, 0, 20).getTime()
    const w = mount({
      setup: () => () =>
        h(AdminUiProvider, { config: { ...config, locale: locale.value } }, () => [
          h(Calendar, { modelValue: order.createdAt }),
          h(RangeCalendar),
          h(DatePicker, { modelValue: order.createdAt }),
          h(DateRangePicker),
          h(TimeField),
          h(OrderDetailsView, { order, currency: 'EUR' }),
          h(LineChart, { data }),
          h(BarChart, { data }),
          h(FunnelChart, { data }),
          h(TimelineChart, { data: [{ row: 'A', start: date, end: date + 86400000 }] }),
        ]),
    })
    for (const tag of ['de-DE', 'en-US']) {
      locale.value = tag
      await nextTick()
      expect(w.getComponent(CalendarRoot).props('locale')).toBe(tag)
      expect(w.getComponent(RangeCalendarRoot).props('locale')).toBe(tag)
      expect(w.getComponent(DatePickerRoot).props('locale')).toBe(tag)
      expect(w.getComponent(DateRangePickerRoot).props('locale')).toBe(tag)
      expect(w.getComponent(TimeFieldRoot).props('locale')).toBe(tag)
      const amount = new Intl.NumberFormat(tag, { style: 'currency', currency: 'EUR' }).format(
        order.total,
      )
      const details = w.getComponent(OrderDetailsView).element.textContent
      expect(details).toContain(amount)
      expect(details).toContain(
        new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'short', day: 'numeric' }).format(
          date,
        ),
      )
      const number = new Intl.NumberFormat(tag).format(order.total)
      expect(w.getComponent(LineChart).get('tbody').text()).toContain(number)
      expect(w.getComponent(BarChart).get('tbody').text()).toContain(number)
      expect(w.getComponent(FunnelChart).get('tbody').element.textContent).toContain(
        new Intl.NumberFormat(tag, { style: 'percent' }).format(1),
      )
      expect(w.getComponent(TimelineChart).get('tbody').element.textContent).toContain(
        new Intl.DateTimeFormat(tag, { month: 'short', day: 'numeric' }).format(date),
      )
    }
    w.unmount()
  })
  it('uses component overrides and keeps application-provided date labels', () => {
    const w = mount(AdminUiProvider, {
      props: { config: { ...config, locale: 'de-DE' } },
      slots: {
        default: () => [
          h(OrderDetailsView, { order: { ...order, createdAt: 'Yesterday' }, locale: 'en-US' }),
          h(BarChart, { data, locale: 'en-US' }),
          h(DatePicker, { locale: 'fr-FR' }),
          h(LineChart, { data, locale: 'bad_tag' }),
        ],
      },
    })
    expect(w.getComponent(DatePickerRoot).props('locale')).toBe('fr-FR')
    expect(w.getComponent(BarChart).get('tbody').text()).toContain('1,234.5')
    expect(w.getComponent(LineChart).get('tbody').text()).toContain('1.234,5')
    expect(w.getComponent(OrderDetailsView).text()).toContain('$1,234.50')
    expect(w.text()).toContain('Yesterday')
    w.unmount()
  })
  for (const Chart of [LineChart, BarChart]) {
    it('keeps the header, loading, empty and accessible values consistent without a provider', async () => {
      const w = mount(Chart, {
        props: {
          data: [],
          title: 'Sales',
          description: 'Weekly',
          height: 180,
          loading: true,
          valuePrefix: '€',
        },
      })
      expect(w.text()).toContain('Weekly')
      expect(w.find('[style*="180px"]').exists()).toBe(true)
      expect(w.text()).not.toContain('No chart data')
      await w.setProps({ loading: false })
      expect(w.text()).toContain('No chart data')
      await w.setProps({ data })
      expect(w.get('[role=img]').attributes('aria-label')).toBe('Sales')
      expect(w.get('tbody').text()).toContain('€1,234.5')
      await w.setProps({ locale: 'de-DE' })
      expect(w.get('tbody').text()).toContain('€1.234,5')
      w.unmount()
    })
  }
})
