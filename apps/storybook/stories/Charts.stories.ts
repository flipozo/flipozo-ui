import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { BarChart, DonutChart, LineChart } from '@flipozo/admin-ui'

const meta: Meta = {
  title: 'Admin/Charts',
  tags: ['autodocs'],
}

export default meta

const data = [
  { label: 'Jul', value: 120 },
  { label: 'Aug', value: 185 },
  { label: 'Sep', value: 160 },
  { label: 'Oct', value: 240 },
]

export const AllCharts: StoryObj = {
  render: () => ({
    components: { LineChart, BarChart, DonutChart },
    setup() {
      return { data }
    },
    template: `
      <div class="grid gap-6 lg:grid-cols-3">
        <LineChart title="Revenue" :data="data" value-prefix="$" />
        <BarChart title="Signups" :data="data" />
        <DonutChart title="Mix" :data="data" />
      </div>
    `,
  }),
}
