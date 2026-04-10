/**
 * Keep redirect / sticky-origin behavior in sync with lib/wp-graphql-fetch.ts
 */
const BAD = new Set(['rinconesmexicanos.com', 'www.rinconesmexicanos.com'])

const LOOP_HINT =
  'WordPress redirects GraphQL to the public domain (405 on static hosting). ' +
  'Add wordpress-mu-plugins/graphql-no-canonical-redirect.php to wp-content/mu-plugins/ on WordPress, then rebuild.'

function siteHostname() {
  const raw = process.env.SITE_URL?.trim()
  if (raw) {
    try {
      return new URL(raw).hostname
    } catch {
      /* ignore */
    }
  }
  return 'rinconesmexicanos.mx'
}

function collapsePath(url) {
  try {
    const u = new URL(url)
    u.pathname = u.pathname.replace(/\/{2,}/g, '/')
    return u.toString()
  } catch {
    return url
  }
}

function canonicalizeGraphqlRequestUrl(url) {
  let u = collapsePath(url)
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

export function normalizeWordPressApiUrl(url) {
  try {
    const u = new URL(url)
    if (BAD.has(u.hostname)) {
      u.hostname = siteHostname()
      return collapsePath(u.toString())
    }
  } catch {
    /* keep original */
  }
  return collapsePath(url)
}

function shouldStickGraphqlRedirectToWpHost(redirectHostname, stickyOrigin) {
  try {
    const wp = new URL(stickyOrigin)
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

    const fallbackSite =
      process.env.SITE_URL?.trim() ||
      process.env.CF_PAGES_URL?.trim() ||
      'https://rinconesmexicanos.mx'
    try {
      const pub = new URL(fallbackSite).hostname
      if (redirectHostname === pub || redirectHostname === `www.${pub}`) return true
    } catch {
      /* ignore */
    }

    if (BAD.has(redirectHostname)) return true
  } catch {
    return false
  }
  return false
}

export async function fetchWpGraphql(rawUrl, { headers, body }, options = {}) {
  const stickyRoot = options.stickyApiOrigin?.trim()
  let url = canonicalizeGraphqlRequestUrl(normalizeWordPressApiUrl(rawUrl))
  const seen = new Set()

  for (let hop = 0; hop < 10; hop++) {
    if (seen.has(url)) {
      throw new Error(`WordPress GraphQL redirect loop (${url}). ${LOOP_HINT}`)
    }
    seen.add(url)

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body,
      redirect: 'manual',
    })
    if (res.status < 300 || res.status >= 400) return res
    const loc = res.headers.get('location')
    if (!loc) {
      throw new Error(`WordPress GraphQL ${res.status} redirect without Location`)
    }

    let next = canonicalizeGraphqlRequestUrl(
      normalizeWordPressApiUrl(new URL(loc, url).toString())
    )

    if (stickyRoot) {
      try {
        const n = new URL(next)
        if (shouldStickGraphqlRedirectToWpHost(n.hostname, stickyRoot)) {
          const wpOrigin = new URL(stickyRoot).origin
          next = canonicalizeGraphqlRequestUrl(
            collapsePath(new URL(`${n.pathname}${n.search}`, wpOrigin).toString())
          )
        }
      } catch {
        /* keep next */
      }
    }

    url = next
  }
  throw new Error(`WordPress GraphQL: too many redirects. ${LOOP_HINT}`)
}
