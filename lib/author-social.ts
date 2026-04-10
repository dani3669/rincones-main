/**
 * Normalizes author social fields from WP split-authors / Yoast-style `seo.social` into full URLs
 * for react-social-icons (order matches about.tsx: IG → Facebook → LinkedIn → optional X, etc.).
 */
export type AuthorSocial = {
  facebook?: string
  instagram?: string
  linkedIn?: string
  twitter?: string
  youtube?: string
  tiktok?: string
}

function twitterUrl(raw: string) {
  const t = raw.trim()
  if (!t) return null
  if (/^https?:\/\//i.test(t)) return t
  const h = t.replace(/^@/, '')
  return `https://twitter.com/${h}`
}

function tiktokUrl(raw: string) {
  const t = raw.trim()
  if (!t) return null
  if (/^https?:\/\//i.test(t)) return t
  const h = t.replace(/^@/, '')
  return `https://www.tiktok.com/@${h}`
}

/** Ordered list of profile URLs (deduped). */
export function authorSocialProfileUrls(social: AuthorSocial | undefined | null): string[] {
  if (!social || typeof social !== 'object') return []
  const out: string[] = []
  const push = (u: string | null | undefined) => {
    const s = String(u || '').trim()
    if (s && !out.includes(s)) out.push(s)
  }
  push(social.instagram)
  push(social.facebook)
  push(social.linkedIn)
  push(twitterUrl(social.twitter || '') || undefined)
  push(social.youtube)
  push(tiktokUrl(social.tiktok || '') || undefined)
  return out
}
