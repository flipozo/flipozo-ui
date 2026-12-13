import { describe, expect, it } from 'vitest'
import { sanitizeHtml, sanitizeUrl } from '../src/lib/sanitize'

describe('sanitize', () => {
  it('preserves block alignment without admitting arbitrary CSS or align attributes', () => {
    expect(sanitizeHtml('<p style="color:red;text-align:center">Hello</p>')).toBe(
      '<p style="text-align: center;">Hello</p>',
    )
    expect(sanitizeHtml('<div align="right">Right</div>')).toBe(
      '<div style="text-align: right;">Right</div>',
    )
    expect(sanitizeHtml('<p align="left;position:fixed">Text</p>')).toBe('<p>Text</p>')
  })

  it('allows safe URL schemes and relative paths', () => {
    expect(sanitizeUrl('https://example.com')).toBe('https://example.com')
    expect(sanitizeUrl('http://example.com/a')).toBe('http://example.com/a')
    expect(sanitizeUrl('mailto:test@example.com')).toBe('mailto:test@example.com')
    expect(sanitizeUrl('/orders')).toBe('/orders')
    expect(sanitizeUrl('#section')).toBe('#section')
  })

  it('rejects unsafe URL schemes', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull()
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
    expect(sanitizeUrl('vbscript:msgbox(1)')).toBeNull()
  })

  it('strips scripts, event handlers, and dangerous hrefs from HTML', () => {
    const dirty =
      '<p onclick="alert(1)">Hello <strong>world</strong><script>alert(2)</script><a href="javascript:alert(3)">bad</a><a href="https://example.com" target="_blank">good</a></p>'
    const clean = sanitizeHtml(dirty)
    expect(clean).not.toContain('script')
    expect(clean).not.toContain('onclick')
    expect(clean).not.toContain('javascript:')
    expect(clean).toContain('<strong>world</strong>')
    expect(clean).toContain('href="https://example.com"')
    expect(clean).toContain('rel="noopener noreferrer"')
  })
})
