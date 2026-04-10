/** Canonical site URLs for SEO, JSON-LD, and sitemaps. */
export const SITE_ORIGIN = 'https://rinconesmexicanos.mx'

/** StayWork CDMX (sister brand) — author / trust links for host-written guides. */
export const STAYWORK_ORIGIN = 'https://stayworkcdmx.com'
export const STAYWORK_ABOUT_URL = `${STAYWORK_ORIGIN}/about`

/** Transparent about page (create in WP or static; required for Google News / Discover trust). */
export const ABOUT_PATH = '/about'
export const ABOUT_URL = `${SITE_ORIGIN}${ABOUT_PATH}`

export const PUBLISHER_NAME = 'Rincones Mexicanos'

/**
 * Organization logo for schema.org publisher.logo.
 * Replace with /logo.png (≥600×60px per Google) when you upload the asset.
 */
export const PUBLISHER_LOGO_URL = `${SITE_ORIGIN}/images/default-post-cover.svg`

export const DEFAULT_OG_IMAGE_URL = `${SITE_ORIGIN}/images/default-post-cover.svg`

/** Host card / split-author avatar (`public/images/authors/`). Relative path for `next/image`. */
export const DANIEL_HOST_AVATAR_PATH = '/images/authors/daniel-angel-fidel.jpg'
export const DANIEL_HOST_AVATAR_URL = `${SITE_ORIGIN}${DANIEL_HOST_AVATAR_PATH}`

/** Analí — from Instagram @ana_lopez8827 profile (self-hosted copy under `public/images/authors/`). */
export const ANALI_HOST_AVATAR_PATH = '/images/authors/anali-host.jpg'
export const ANALI_HOST_AVATAR_URL = `${SITE_ORIGIN}${ANALI_HOST_AVATAR_PATH}`
