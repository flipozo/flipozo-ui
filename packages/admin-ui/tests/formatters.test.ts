import { describe, expect, it } from 'vitest'
import {
  cn,
  formatCurrency,
  formatDate,
  formatFileSize,
  formatNumber,
  formatPercent,
} from '../src'

describe('lib utilities', () => {
  it('merges tailwind classes with cn()', () => {
    const isHidden = false
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
    expect(cn('text-sm', isHidden && 'hidden', 'font-medium')).toBe('text-sm font-medium')
  })

  it('formats currency, numbers, and percentages', () => {
    expect(formatCurrency(1234.5, 'USD', 'en-US')).toBe('$1,234.50')
    expect(formatNumber(42500, 'en-US')).toBe('42,500')
    expect(formatPercent(12.5, 'en-US', 1)).toBe('12.5%')
  })

  it('formats dates safely', () => {
    expect(formatDate('2026-12-02T00:00:00Z', 'en-US', { year: 'numeric', timeZone: 'UTC' })).toBe(
      '2026',
    )
    expect(formatDate('invalid-date')).toBe('')
  })

  it('formats file sizes', () => {
    expect(formatFileSize(0)).toBe('0 B')
    expect(formatFileSize(512)).toBe('512 B')
    expect(formatFileSize(1536)).toBe('1.5 KB')
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB')
  })
})
