const ALLOWED_TAGS = new Set([
  'A',
  'B',
  'BLOCKQUOTE',
  'BR',
  'CODE',
  'DIV',
  'EM',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'I',
  'IMG',
  'LI',
  'OL',
  'P',
  'PRE',
  'S',
  'SPAN',
  'STRIKE',
  'STRONG',
  'U',
  'UL',
])

const DROP_WITH_CONTENT_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'SVG',
  'MATH',
  'TEMPLATE',
  'NOSCRIPT',
])

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  A: new Set(['href', 'title', 'target', 'rel']),
  IMG: new Set(['src', 'alt', 'title']),
}

const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:'])

/**
 * Validates that a URL uses an allowed scheme or is a relative/hash path.
 * Returns null for unsafe schemes (e.g. `javascript:`, `data:`, `vbscript:`).
 */
export function sanitizeUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../')
  ) {
    return trimmed
  }
  try {
    const parsed = new URL(trimmed)
    return SAFE_URL_PROTOCOLS.has(parsed.protocol) ? trimmed : null
  } catch {
    return null
  }
}

export function sanitizeImageUrl(raw: string): string | null {
  const url = sanitizeUrl(raw)
  if (!url || url.startsWith('#')) return null
  try {
    const parsed = new URL(url, 'https://editor.invalid/')
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

function cleanNode(node: Node): void {
  const children = Array.from(node.childNodes)
  for (const child of children) {
    if (child.nodeType === 1) {
      const el = child as Element
      const tag = el.tagName.toUpperCase()

      if (DROP_WITH_CONTENT_TAGS.has(tag)) {
        el.remove()
        continue
      }

      if (!ALLOWED_TAGS.has(tag)) {
        // Unwrap disallowed container elements, preserving safe text/children
        cleanNode(el)
        el.replaceWith(...Array.from(el.childNodes))
        continue
      }

      if (tag === 'IMG') {
        const src = sanitizeImageUrl(el.getAttribute('src') ?? '')
        if (!src) {
          el.remove()
          continue
        }
        el.setAttribute('src', src)
        if (!el.hasAttribute('alt')) el.setAttribute('alt', '')
      }
      const alignment = (
        (el as HTMLElement).style?.textAlign || el.getAttribute('align')
      )?.toLowerCase()
      const textColor = (el as HTMLElement).style?.color || ''
      const allowed = ALLOWED_ATTRS[tag]
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase()
        if (name.startsWith('on') || !allowed?.has(name)) {
          el.removeAttribute(attr.name)
          continue
        }
        if (tag === 'A' && name === 'href') {
          const safe = sanitizeUrl(attr.value)
          if (!safe) {
            el.removeAttribute(attr.name)
          } else {
            el.setAttribute('href', safe)
          }
        }
      }

      const styles: string[] = []
      if (
        /^(P|DIV|H[1-6]|BLOCKQUOTE|LI)$/.test(tag) &&
        alignment &&
        ['left', 'center', 'right'].includes(alignment)
      ) {
        styles.push(`text-align: ${alignment}`)
      }
      if (
        textColor &&
        /^(#[0-9a-fA-F]{3,8}|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\))$/.test(textColor.trim())
      ) {
        styles.push(`color: ${textColor.trim()}`)
      }
      if (styles.length > 0) {
        el.setAttribute('style', `${styles.join('; ')};`)
      }

      if (tag === 'A' && el.getAttribute('target') === '_blank') {
        el.setAttribute('rel', 'noopener noreferrer')
      }

      cleanNode(el)
    } else if (child.nodeType !== 3) {
      // Drop comments, processing instructions, etc.
      child.remove()
    }
  }
}

/**
 * Sanitizes rich-text HTML using an explicit tag/attribute allowlist and URL scheme validation.
 */
export function sanitizeHtml(input: string): string {
  if (!input) return ''
  if (typeof DOMParser === 'undefined') {
    return ''
  }
  const parser = new DOMParser()
  const doc = parser.parseFromString(input, 'text/html')
  cleanNode(doc.body)
  return doc.body.innerHTML
}
