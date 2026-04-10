/**
 * Usa la primera <img> del HTML del post cuando WordPress no tiene imagen destacada.
 * Sirve para sitios headless sin plugin “auto featured image”.
 */

const DATA_URI = /^data:/i
const INVALID = /^(javascript:|#)/i

function pickFromImgTag(tag: string): string | null {
  const tryAttr = (name: string) => {
    const m = tag.match(
      new RegExp(`\\s${name}=["']([^"']+)["']`, 'i')
    )
    return m?.[1]?.trim() || null
  }
  const candidates = [
    tryAttr('src'),
    tryAttr('data-src'),
    tryAttr('data-lazy-src'),
    tryAttr('data-original'),
  ].filter(Boolean) as string[]
  for (const u of candidates) {
    if (!u || DATA_URI.test(u) || INVALID.test(u)) continue
    if (u.startsWith('//')) return `https:${u}`
    return u
  }
  return null
}

/**
 * Devuelve la URL de la primera imagen útil en HTML (contenido del post).
 */
export function extractFirstImageSrcFromHtml(
  html: string | null | undefined
): string | null {
  if (!html || typeof html !== 'string') return null
  const re = /<img\b[^>]*>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    const url = pickFromImgTag(m[0])
    if (url) return url
  }
  return null
}
