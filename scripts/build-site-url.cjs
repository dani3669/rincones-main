'use strict'

/** Canonical origin for sitemaps / SEO when building production on Cloudflare Pages. */
const PRODUCTION_CANONICAL = 'https://rinconesmexicanos.mx'

/**
 * Single source for sitemap `<loc>` and robots `Sitemap:` lines during `npm run build`.
 *
 * - If SITE_URL is set (Cloudflare env / .env), use it — set Preview to a *.pages.dev URL
 *   only if you intentionally want that in sitemaps for that environment.
 * - Otherwise always use PRODUCTION_CANONICAL. Cloudflare’s CF_PAGES_URL is always
 *   *.pages.dev even for production, so we never infer the sitemap host from it.
 */
function buildSiteUrl() {
  const explicit = process.env.SITE_URL?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')

  return PRODUCTION_CANONICAL.replace(/\/+$/, '')
}

module.exports = { buildSiteUrl, PRODUCTION_CANONICAL }
