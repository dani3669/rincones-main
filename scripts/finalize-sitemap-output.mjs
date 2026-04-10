#!/usr/bin/env node
/**
 * After the second `next build`, force-copy sitemap artifacts from public/ → out/.
 * Next’s public copy step can omit some root files in certain export paths; this guarantees
 * sitemap.xml, sitemap-0.xml, news-sitemap.xml, and robots.txt exist in the deploy folder.
 *
 * Also rewrites any `https://*.rincones.pages.dev` hosts to the canonical origin so CI builds
 * that still picked up CF_PAGES_URL in XML keep correct URLs for Search Console.
 */
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import { fileURLToPath } from 'url'

const require = createRequire(import.meta.url)
const { PRODUCTION_CANONICAL } = require('./build-site-url.cjs')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const pub = path.join(root, 'public')
const outDir = path.join(root, 'out')
const names = ['sitemap.xml', 'sitemap-0.xml', 'news-sitemap.xml', 'robots.txt']
/** Cloudflare Pages deployment URLs for this project (never use as sitemap canonical). */
const PAGES_DEV_HOST = /https:\/\/[a-z0-9]+\.rincones\.pages\.dev/gi

if (!fs.existsSync(outDir)) {
  console.error('[finalize-sitemaps] out/ missing')
  process.exit(1)
}

for (const name of names) {
  const src = path.join(pub, name)
  const dst = path.join(outDir, name)
  if (!fs.existsSync(src)) {
    console.error(`[finalize-sitemaps] missing staged file: ${src}`)
    process.exit(1)
  }
  let text = fs.readFileSync(src, 'utf8')
  const next = text.replace(PAGES_DEV_HOST, PRODUCTION_CANONICAL)
  if (next !== text) {
    console.log(
      `[finalize-sitemaps] Replaced *.rincones.pages.dev with ${PRODUCTION_CANONICAL} in ${name}`
    )
  }
  fs.writeFileSync(dst, next, 'utf8')
}
console.log('[finalize-sitemaps] Wrote sitemap.xml, sitemap-0.xml, news-sitemap.xml, robots.txt → out/')
