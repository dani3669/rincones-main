#!/usr/bin/env node
/**
 * Copy generated sitemap/robots files from out/ into public/ so a second `next build`
 * picks them up during the static export (same path as favicon/*.xml). Some hosts only
 * ship assets that went through Next's public → out copy step.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const outDir = path.join(root, 'out')
const pubDir = path.join(root, 'public')
const names = ['sitemap.xml', 'sitemap-0.xml', 'news-sitemap.xml', 'robots.txt']

for (const name of names) {
  const from = path.join(outDir, name)
  const to = path.join(pubDir, name)
  if (!fs.existsSync(from)) {
    console.error(`[stage-sitemaps] Missing ${from} — run next-sitemap after next build first.`)
    process.exit(1)
  }
  fs.copyFileSync(from, to)
}
console.log('[stage-sitemaps] Copied sitemap.xml, sitemap-0.xml, news-sitemap.xml, robots.txt → public/')
