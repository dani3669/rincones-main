/**
 * Fixes legacy / broken targets inside WordPress post HTML for static export.
 * - /authors/{id} → /about (WP often links to user id 1; we only ship pages for split authors 2/3)
 * - Cloudflare email-protection URLs → /about#contacto (no CF worker on static HTML)
 */
export function rewriteInternalLinksInPostHtml(html: string): string {
  let s = html || ''

  s = s.replace(
    /href=(["'])https?:\/\/(?:www\.)?rinconesmexicanos\.mx\/authors\/\d+\/?\1/gi,
    'href=$1/about$1'
  )
  s = s.replace(
    /href=(["'])\/\/(?:www\.)?rinconesmexicanos\.mx\/authors\/\d+\/?\1/gi,
    'href=$1/about$1'
  )
  s = s.replace(/href=(["'])\/authors\/\d+\/?\1/gi, 'href=$1/about$1')

  s = s.replace(
    /href=(["'])https?:\/\/(?:www\.)?rinconesmexicanos\.mx\/cdn-cgi\/l\/email-protection[^'"]*\1/gi,
    'href=$1/about#contacto$1'
  )
  s = s.replace(
    /href=(["'])\/\/(?:www\.)?rinconesmexicanos\.mx\/cdn-cgi\/l\/email-protection[^'"]*\1/gi,
    'href=$1/about#contacto$1'
  )
  s = s.replace(
    /href=(["'])\/cdn-cgi\/l\/email-protection[^'"]*\1/gi,
    'href=$1/about#contacto$1'
  )

  return s
}

/** If the href should be rewritten, return the new path; otherwise null. */
export function rewriteBrokenPostHref(href: string): string | null {
  const h = String(href || '').trim()
  if (!h) return null

  try {
    if (/^https?:\/\//i.test(h)) {
      const u = new URL(h)
      const host = u.hostname.replace(/^www\./i, '').toLowerCase()
      if (host !== 'rinconesmexicanos.mx') return null
      if (/^\/authors\/\d+\/?$/i.test(u.pathname)) return '/about'
      if (u.pathname.startsWith('/cdn-cgi/l/email-protection')) return '/about#contacto'
      return null
    }
  } catch {
    return null
  }

  if (/^\/authors\/\d+\/?$/i.test(h)) return '/about'
  if (h.startsWith('/cdn-cgi/l/email-protection')) return '/about#contacto'
  return null
}
