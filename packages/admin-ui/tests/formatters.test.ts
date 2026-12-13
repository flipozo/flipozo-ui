import { describe, expect, it } from 'vitest'
import { cn, formatCurrency, formatDate, formatFileSize, formatNumber, formatPercent } from '../src'

describe('lib utilities', () => {
  it('merges tailwind classes with cn()', () => {
    const isHidden = false
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
    expect(cn('text-sm', isHidden && 'hidden', 'font-medium')).toBe('text-sm font-medium')
  })

  it('formats currency, numbers, and percentages', () => {
    expect(formatCurrency(1234.5, 'USD', 'en-US')).toBe('$1,234.50')
    expect(formatCurrency(1.234, 'KWD').replace(/\s/g, ' ')).toBe('KWD 1.234')
    expect(formatCurrency(123, 'JPY')).toBe('¥123')
    expect(formatNumber(42500, 'en-US')).toBe('42,500')
    expect(formatPercent(12.5, 'en-US', 1)).toBe('12.5%')
  })

  it('formats dates safely', () => {
    expect(formatDate('2026-12-02T00:00:00Z', 'en-US', { year: 'numeric', timeZone: 'UTC' })).toBe(
      '2026',
    )
    expect(formatDate('2025-02-29')).toBe('')
    expect(formatDate('2025-02-29T10:00:00Z')).toBe('')
    expect(formatDate('2024-02-29')).toBe('Feb 29, 2024')
    expect(formatDate('2024-04-31')).toBe('')
    expect(formatDate('invalid-date')).toBe('')
  })

  it('formats file sizes', () => {
    expect(formatFileSize(0.5)).toBe('0 B')
    expect(formatFileSize(0)).toBe('0 B')
    expect(formatFileSize(512)).toBe('512 B')
    expect(formatFileSize(1536)).toBe('1.5 KB')
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB')
  })
})
