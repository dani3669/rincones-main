/**
 * next/image custom loader for static export (no Image Optimization API).
 * - ExactDN (EWWW): ?w= & ?quality=
 * - Unsplash: ?w= & ?q= & auto=format (imgix-style)
 *
 * @see https://docs.ewww.io/article/115-exactdn-easy-io-api
 * @see https://unsplash.com/documentation#dynamically-resizable-images
 * @param {{ src: string; width: number; quality?: number }} opts
 * @returns {string}
 */
module.exports = function remoteImageLoader({ src, width, quality }) {
  if (!src) return src

  if (src.startsWith('/') && !src.startsWith('//')) {
    return src
  }

  let url
  try {
    url = new URL(src)
  } catch {
    return src
  }

  const host = url.hostname.toLowerCase()
  const isExactDn = host === 'exactdn.com' || host.endsWith('.exactdn.com')
  const isUnsplash =
    host === 'images.unsplash.com' || host === 'plus.unsplash.com'

  if (!isExactDn && !isUnsplash) {
    return src
  }

  const w = Math.min(4096, Math.max(1, Math.round(Number(width) || 1)))
  url.searchParams.set('w', String(w))

  if (isUnsplash) {
    const q =
      quality != null && !Number.isNaN(Number(quality))
        ? Math.min(100, Math.max(1, Math.round(Number(quality))))
        : 80
    url.searchParams.set('q', String(q))
    if (!url.searchParams.has('auto')) {
      url.searchParams.set('auto', 'format')
    }
    if (!url.searchParams.has('fit')) {
      url.searchParams.set('fit', 'max')
    }
    return url.toString()
  }

  if (quality != null && !Number.isNaN(Number(quality))) {
    const q = Math.min(90, Math.max(20, Math.round(Number(quality))))
    url.searchParams.set('quality', String(q))
  }

  return url.toString()
}
