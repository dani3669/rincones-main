/**
 * Decode common HTML entities and numeric character references to plain text.
 * WordPress excerpts/titles often ship with &#8217; (’) etc. Content may be
 * double-encoded (e.g. &amp;#8217;), so we decode in passes until stable.
 */
function decodeOnce(input: string): string {
  let s = input

  // Decimal: &#8217;
  s = s.replace(/&#(\d+);/g, (_, n) => {
    const code = parseInt(n, 10)
    if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return _
    try {
      return String.fromCodePoint(code)
    } catch {
      return _
    }
  })

  // Hex: &#x2019;
  s = s.replace(/&#x([0-9a-fA-F]+);/gi, (_, h) => {
    const code = parseInt(h, 16)
    if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return _
    try {
      return String.fromCodePoint(code)
    } catch {
      return _
    }
  })

  // Named entities (&amp; must be last so &amp;#8217; becomes &#8217; then decodes on next pass)
  const named: [string, string][] = [
    ['&quot;', '"'],
    ['&apos;', "'"],
    ['&lt;', '<'],
    ['&gt;', '>'],
    ['&#39;', "'"],
    ['&nbsp;', ' '],
    ['&ndash;', '\u2013'],
    ['&mdash;', '\u2014'],
    ['&lsquo;', '\u2018'],
    ['&rsquo;', '\u2019'],
    ['&ldquo;', '\u201c'],
    ['&rdquo;', '\u201d'],
    ['&hellip;', '\u2026'],
    ['&amp;', '&'],
  ]
  for (const [entity, ch] of named) {
    if (s.includes(entity)) s = s.split(entity).join(ch)
  }

  return s
}

export function decodeHtmlEntities(input: string): string {
  if (!input) return ''

  let s = input
  let prev = ''
  // Resolve double-encoding (&amp;#8217;) and similar
  for (let i = 0; i < 12 && s !== prev; i++) {
    prev = s
    s = decodeOnce(s)
  }

  return s
}
