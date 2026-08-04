#!/usr/bin/env node
/**
 * Google News sitemap (English hub only). Google often cites ~2 days for News sitemaps; a
 * 48h-only filter leaves this file empty on most deploys. We default to 14 days so builds
 * surface recent EN guides; tighten with NEWS_SITEMAP_MAX_AGE_DAYS=2 if you want stricter.
 *
 * Writes out/news-sitemap.xml after `next build` (static export → out/).
 *
 * Siempre escribe el archivo si existe `out/`: un urlset vacío es válido y evita 404 en
 * robots.txt / Search Console cuando falta WORDPRESS_API_URL en CI o no hay posts recientes.
 *
 * Env: WORDPRESS_API_URL (GraphQL endpoint), same as Next build.
 *      NEWS_SITEMAP_MAX_AGE_DAYS — optional, default 14, max 365 (integer ≥ 1).
 */
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import { fileURLToPath } from 'url'
import {
  fetchWpGraphql,
  normalizeWordPressApiUrl,
} from './wp-graphql-fetch.mjs'

const require = createRequire(import.meta.url)
const { buildSiteUrl } = require('./build-site-url.cjs')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

const SITE_URL = buildSiteUrl()
const EN_TAG = 'rincones-en'
const SECTION_SLUGS = ['cdmx-nomad', 'roma-norte']

function maxAgeDaysMs(env) {
  const raw = env.NEWS_SITEMAP_MAX_AGE_DAYS
  let d = raw != null && String(raw).trim() !== '' ? Number(raw) : 14
  if (!Number.isFinite(d) || d < 1) d = 14
  if (d > 365) d = 365
  return d * 24 * 60 * 60 * 1000
}

const EMPTY_NEWS_URLSET = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
</urlset>
`

function loadDotEnv() {
  const p = path.join(root, '.env')
  if (!fs.existsSync(p)) return {}
  const out = {}
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const eq = t.indexOf('=')
    if (eq === -1) continue
    const k = t.slice(0, eq).trim()
    let v = t.slice(eq + 1).trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    out[k] = v
  }
  return out
}

function pickSection(categorySlugs) {
  return SECTION_SLUGS.find((s) => categorySlugs.includes(s))
}

function toNewsDate(raw) {
  if (!raw) return new Date().toISOString()
  const d = new Date(String(raw).trim())
  return Number.isFinite(d.getTime()) ? d.toISOString() : new Date().toISOString()
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** XML 1.0 disallows most C0 controls (keep TAB, LF, CR). */
function stripInvalidXmlChars(s) {
  return String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
}

function stripHtmlTitle(html) {
  const plain = stripInvalidXmlChars(
    String(html || '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim() || 'Untitled'
  )
  return escapeXml(plain)
}

function writeNewsSitemapFile(outFile, body, label) {
  fs.writeFileSync(outFile, body, 'utf8')
  console.log(`[news-sitemap] Wrote ${outFile} (${label})`)
}

async function main() {
  const outDir = path.join(root, 'out')
  const outFile = path.join(outDir, 'news-sitemap.xml')

  if (!fs.existsSync(outDir)) {
    console.warn('[news-sitemap] out/ missing — run next build first. Skipping.')
    return
  }

  /* process.env gana sobre .env (CI / Cloudflare deben poder forzar o vaciar sin que .env local pise) */
  const env = { ...loadDotEnv(), ...process.env }
  const rawWpApi = env.WORDPRESS_API_URL?.trim()
  const apiUrl =
    env.WORDPRESS_GRAPHQL_ENDPOINT?.trim() || rawWpApi
  if (!apiUrl) {
    console.warn(
      '[news-sitemap] WORDPRESS_API_URL (or WORDPRESS_GRAPHQL_ENDPOINT) missing — writing empty news-sitemap.xml (avoids 404 vs robots.txt)'
    )
    writeNewsSitemapFile(outFile, EMPTY_NEWS_URLSET, 'empty, no WP URL')
    return
  }

  const query = `
    query EnGuidePostsNewsSitemap {
      posts(
        first: 200
        where: {
          tagSlugIn: ["${EN_TAG}"]
          orderby: { field: MODIFIED, order: DESC }
        }
      ) {
        nodes {
          slug
          title
          date
          modified
          categories {
            nodes {
              slug
            }
          }
        }
      }
    }
  `

  let stickyApiOrigin
  if (rawWpApi) {
    try {
      stickyApiOrigin = new URL(normalizeWordPressApiUrl(rawWpApi)).origin
    } catch {
      stickyApiOrigin = undefined
    }
  }

  let json = null
  try {
    const res = await fetchWpGraphql(
      apiUrl,
      {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      },
      { stickyApiOrigin }
    )
    if (!res.ok) {
      throw new Error(`GraphQL HTTP ${res.status} ${res.url}`)
    }
    const text = await res.text()
    if (!text?.trim()) {
      throw new Error('GraphQL empty body')
    }
    json = JSON.parse(text)
  } catch (e) {
    // Local-first: WP caído no bloquea — el sitemap lleva las noticias locales.
    console.error('[news-sitemap] Fetch failed (WP caído, continúa con local):', e)
  }

  if (json?.errors?.length) {
    console.error('[news-sitemap] GraphQL errors:', json.errors)
    json = null
  }

  const nodes = json?.data?.posts?.nodes || []
  const now = Date.now()
  const windowMs = maxAgeDaysMs(env)
  const cutoff = now - windowMs

  const urls = []
  for (const node of nodes) {
    const catSlugs = (node.categories?.nodes || []).map((c) => c.slug)
    const section = pickSection(catSlugs)
    if (!section) continue

    const tMod = node.modified ? new Date(node.modified).getTime() : NaN
    const tDate = node.date ? new Date(node.date).getTime() : NaN
    const recencyMs = Math.max(
      Number.isFinite(tMod) ? tMod : 0,
      Number.isFinite(tDate) ? tDate : 0
    )
    if (!recencyMs || recencyMs < cutoff) continue

    const loc = `${SITE_URL}/en/${section}/${node.slug}`
    const title = stripHtmlTitle(node.title)
    const pubDate = toNewsDate(node.modified || node.date)

    urls.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>Rincones Mexicanos</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(pubDate)}</news:publication_date>
      <news:title>${title}</news:title>
    </news:news>
  </url>`)
  }

  // Noticias locales (content/news + manifest.json) — la máquina de noticias.
  // Siempre se incluyen, aunque el WP esté caído (local-first).
  try {
    const fs = await import('fs')
    const path = await import('path')
    const __dirname2 = path.dirname(fileURLToPath(import.meta.url))
    const newsDir = path.join(__dirname2, '..', 'content', 'news')
    const manifest = JSON.parse(
      fs.readFileSync(path.join(newsDir, 'manifest.json'), 'utf8')
    )
    for (const [slug, meta] of Object.entries(manifest)) {
      if (!meta?.title || !meta?.date) continue
      const loc = `${SITE_URL}/news/${slug}`
      const pubDate = toNewsDate(meta.date)
      urls.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>Rincones Mexicanos</news:name>
        <news:language>es</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(pubDate)}</news:publication_date>
      <news:title>${escapeXml(meta.title)}</news:title>
    </news:news>
  </url>`)
    }
    console.log(`[news-sitemap] +${urls.length} URLs (incluye noticias locales)`)
  } catch {
    // sin content/news o manifest roto: no bloquea el sitemap
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls.join('\n')}
</urlset>
`

  const days = Math.round(windowMs / (24 * 60 * 60 * 1000))
  writeNewsSitemapFile(
    outFile,
    body,
    `${urls.length} URL(s), last ${days} day(s) by max(pub, modified)`
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
