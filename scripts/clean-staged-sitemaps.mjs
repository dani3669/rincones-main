#!/usr/bin/env node
/**
 * Remove sitemap artifacts from public/ before a build. They are re-staged after
 * next-sitemap so a previous run cannot copy stale XML into out/ on the first pass.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const pub = path.join(root, 'public')
const names = ['sitemap.xml', 'sitemap-0.xml', 'news-sitemap.xml', 'robots.txt']

for (const name of names) {
  const p = path.join(pub, name)
  try {
    fs.unlinkSync(p)
  } catch (e) {
    if (e.code !== 'ENOENT') throw e
  }
}
