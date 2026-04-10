import { SITE_ORIGIN } from './site-config'

/**
 * Deploy / WP misconfigurations sometimes use rinconesmexicanos.com; the live domain is
 * .mx and .com may not resolve (ENOTFOUND), which breaks `fetch()` during `next build`.
 */
const BAD_HOSTNAMES = new Set(['rinconesmexicanos.com', 'www.rinconesmexicanos.com'])

function canonicalSiteHostname(): string {
  const raw = process.env.SITE_URL?.trim()
  if (raw) {
    try {
      return new URL(raw).hostname
    } catch {
      /* ignore */
    }
  }
  try {
    return new URL(SITE_ORIGIN).hostname
  } catch {
    return 'rinconesmexicanos.mx'
  }
}

/** Collapse `/graphql` typos like `//graphql` from bad WP redirect Location headers. */
export function collapseUrlPathSlashes(url: string): string {
  try {
    const u = new URL(url)
    u.pathname = u.pathname.replace(/\/{2,}/g, '/')
    return u.toString()
  } catch {
    return url
  }
}

/**
 * One stable form for dedup + redirect following. WP/nginx often 301 between `/graphql` and
 * `/graphql/`; treating them as different caused false "redirect loop" errors.
 */
export function canonicalizeGraphqlRequestUrl(url: string): string {
  let u = collapseUrlPathSlashes(url)
  try {
    const parsed = new URL(u)
    if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
      parsed.pathname = parsed.pathname.replace(/\/+$/, '') || '/'
    }
    return parsed.toString()
  } catch {
    return u
  }
}

export function normalizeWordPressApiUrl(url: string): string {
  try {
    const u = new URL(url)
    if (BAD_HOSTNAMES.has(u.hostname)) {
      u.hostname = canonicalSiteHostname()
      return collapseUrlPathSlashes(u.toString())
    }
  } catch {
    /* keep original */
  }
  return collapseUrlPathSlashes(url)
}

/**
 * When WP 301s GraphQL to the public domain (apex on Cloudflare Pages), following that URL
 * yields 405. If `WORDPRESS_API_URL` points at another origin (e.g. host panel hostname),
 * we should POST to that origin + redirect path instead.
 */
export function shouldStickGraphqlRedirectToWpHost(
  redirectHostname: string,
  wpApiOrigin: string
): boolean {
  try {
    const wp = new URL(wpApiOrigin)
    if (!wp.hostname || redirectHostname === wp.hostname) return false

    const siteRaw = process.env.SITE_URL?.trim()
    if (siteRaw) {
      try {
        const h = new URL(siteRaw).hostname
        if (redirectHostname === h || redirectHostname === `www.${h}`) return true
      } catch {
        /* ignore */
      }
    }

    try {
      const pub = new URL(SITE_ORIGIN).hostname
      if (redirectHostname === pub || redirectHostname === `www.${pub}`) return true
    } catch {
      /* ignore */
    }

    if (BAD_HOSTNAMES.has(redirectHostname)) return true
  } catch {
    return false
  }
  return false
}

export function normalizeRinconesAssetUrl(
  url: string | null | undefined
): string | null | undefined {
  if (url == null || url === '') return url
  try {
    const u = new URL(url)
    if (BAD_HOSTNAMES.has(u.hostname)) {
      u.hostname = canonicalSiteHostname()
      return u.toString()
    }
  } catch {
    return url
  }
  return url
}
