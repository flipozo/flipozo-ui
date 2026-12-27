import type { Gradient } from '@unovis/ts/types/gradient'

export interface ChartDatum {
  label: string
  value: number
}
export interface XYChartProps {
  title?: string
  description?: string
  data: ChartDatum[]
  loading?: boolean
  locale?: string
  valuePrefix?: string
  height?: number
  gradient?: Gradient | boolean
}
