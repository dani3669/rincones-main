#!/usr/bin/env node
/**
 * Fail the build if static export is missing sitemap artifacts.
 * Cloudflare Pages must use `npm run build`, not `next build` alone — otherwise
 * next-sitemap never runs and production serves 404 for /sitemap.xml.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, '..', 'out')

const required = [
  ['sitemap.xml', '<sitemapindex'],
  ['sitemap-0.xml', '<urlset'],
  ['news-sitemap.xml', '<urlset'],
  ['robots.txt', 'Sitemap:'],
]

function fail(msg) {
  console.error(`[verify-sitemaps] ${msg}`)
  process.exit(1)
}

if (!fs.existsSync(outDir)) fail('out/ missing — run next build first.')

for (const [name, needle] of required) {
  const p = path.join(outDir, name)
  if (!fs.existsSync(p)) {
    fail(`Missing ${name}. Use full "npm run build" (includes next-sitemap), not only "next build".`)
  }
  const head = fs.readFileSync(p, 'utf8').slice(0, 4000)
  if (!head.includes(needle)) {
    fail(`${name} exists but does not look like a valid sitemap/robots file.`)
  }
}

console.log('[verify-sitemaps] OK — sitemap.xml, sitemap-0.xml, news-sitemap.xml, robots.txt')
