/**
 * Unsplash permite redimensionar vía query (p. ej. w, q, auto=format).
 * @see https://unsplash.com/documentation#dynamically-resizable-images
 */
const UNSPLASH_HOSTS = new Set(['images.unsplash.com', 'plus.unsplash.com'])

/**
 * Asegura parámetros razonables cuando WP pega la URL “cruda” de Unsplash.
 * No sustituye la atribución: sigue siendo obligatoria en el editor (pie de foto / caption).
 */
export function optimizeUnsplashSrc(src: string, maxWidth = 1600): string {
  const s = String(src || '').trim()
  if (!s) return s
  try {
    const u = new URL(s)
    if (!UNSPLASH_HOSTS.has(u.hostname.toLowerCase())) return s

    const w = parseInt(u.searchParams.get('w') || '0', 10)
    if (!w || w > maxWidth) {
      u.searchParams.set('w', String(maxWidth))
    }
    if (!u.searchParams.has('q')) {
      u.searchParams.set('q', '80')
    }
    if (!u.searchParams.has('auto')) {
      u.searchParams.set('auto', 'format')
    }
    if (!u.searchParams.has('fit')) {
      u.searchParams.set('fit', 'max')
    }
    return u.toString()
  } catch {
    return s
  }
}
