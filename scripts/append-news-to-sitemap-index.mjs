#!/usr/bin/env node
/**
 * Tras `next-sitemap`, añade `news-sitemap.xml` al índice `out/sitemap.xml` si no está.
 * Así Google puede leer un solo sitemap índice (menos puntos de fallo que depender solo de robots).
 */
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import { fileURLToPath } from 'url'

const require = createRequire(import.meta.url)
const { buildSiteUrl } = require('./build-site-url.cjs')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const siteUrl = buildSiteUrl()
const indexPath = path.join(root, 'out', 'sitemap.xml')
const newsLoc = `${siteUrl}/news-sitemap.xml`

if (!fs.existsSync(indexPath)) {
  console.warn('[sitemap-index] out/sitemap.xml missing — skip')
  process.exit(0)
}

let xml = fs.readFileSync(indexPath, 'utf8')
if (xml.includes('news-sitemap.xml')) {
  console.log('[sitemap-index] news-sitemap.xml already in index')
  process.exit(0)
}

if (!xml.includes('</sitemapindex>')) {
  console.warn('[sitemap-index] not a sitemap index — skip')
  process.exit(0)
}

const insertion = `  <sitemap><loc>${newsLoc}</loc></sitemap>\n`
xml = xml.replace('</sitemapindex>', `${insertion}</sitemapindex>`)
fs.writeFileSync(indexPath, xml, 'utf8')
console.log('[sitemap-index] Appended news-sitemap.xml to sitemap.xml')
