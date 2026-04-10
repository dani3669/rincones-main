import {
  canonicalizeGraphqlRequestUrl,
  collapseUrlPathSlashes,
  normalizeWordPressApiUrl,
  shouldStickGraphqlRedirectToWpHost,
} from './wp-origin-normalize'

const LOOP_HINT =
  'WordPress redirects GraphQL to your public domain, which only serves static files (405). ' +
  'Copy wordpress-mu-plugins/graphql-no-canonical-redirect.php from this repo into wp-content/mu-plugins/ on the WordPress server, then rebuild. ' +
  'Alternatively proxy POST /graphql on your CDN to the WordPress host.'

/**
 * WordPress often 301/302s the GraphQL endpoint to the "site URL" host. If that host is
 * misconfigured as rinconesmexicanos.com (no DNS), the default fetch redirect follower fails
 * with ENOTFOUND. We follow redirects manually and rewrite the known-bad host to .mx.
 *
 * If the public domain only serves static HTML (e.g. Cloudflare Pages), POSTing there returns
 * 405. When `stickyApiOrigin` is set (from WORDPRESS_API_URL), redirects to the public site
 * are rewritten to POST on the WP host origin instead. That only succeeds if WordPress stops
 * redirecting (mu-plugin) — otherwise we detect a URL loop and throw with the same hint.
 */
export async function fetchWpGraphql(
  rawUrl: string,
  init: { headers: Record<string, string>; body: string },
  options?: { stickyApiOrigin?: string }
): Promise<Response> {
  const stickyRoot = options?.stickyApiOrigin?.trim()
  let url = canonicalizeGraphqlRequestUrl(normalizeWordPressApiUrl(rawUrl))
  const { headers, body } = init
  const seen = new Set<string>()

  for (let hop = 0; hop < 10; hop++) {
    if (seen.has(url)) {
      throw new Error(
        `WordPress GraphQL redirect loop (${url}). ${LOOP_HINT}`
      )
    }
    seen.add(url)

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body,
      redirect: 'manual',
    })

    if (res.status < 300 || res.status >= 400) {
      return res
    }

    const loc = res.headers.get('location')
    if (!loc) {
      throw new Error(
        `WordPress GraphQL returned ${res.status} redirect without Location header`
      )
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
            collapseUrlPathSlashes(
              new URL(`${n.pathname}${n.search}`, wpOrigin).toString()
            )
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
