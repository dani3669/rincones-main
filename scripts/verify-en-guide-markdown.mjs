#!/usr/bin/env node
/**
 * Fail if any EN guide markdown is suspiciously short (accidental wipe / empty commit).
 * Optional per-article override: minMarkdownChars in content/en/manifest.json
 * Each guide must have content/en/faq/<slug>.json (FAQ JSON-LD source) unless skipEnFaqJson: true.
 *
 *   node scripts/verify-en-guide-markdown.mjs
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const DEFAULT_MIN = 1200

const manifestPath = path.join(root, 'content', 'en', 'manifest.json')
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

let errors = 0
for (const [slug, meta] of Object.entries(manifest)) {
  const mdPath = path.join(root, 'content', 'en', `${slug}.md`)
  if (!fs.existsSync(mdPath)) {
    console.error(`Missing ${slug}.md`)
    errors++
    continue
  }
  const body = fs.readFileSync(mdPath, 'utf8')
  const min =
    typeof meta.minMarkdownChars === 'number' ? meta.minMarkdownChars : DEFAULT_MIN
  if (body.length < min) {
    console.error(
      `${slug}.md: ${body.length} chars (minimum ${min}) — possible accidental wipe or empty file`
    )
    errors++
  }

  if (!meta.skipEnFaqJson) {
    const faqPath = path.join(root, 'content', 'en', 'faq', `${slug}.json`)
    if (!fs.existsSync(faqPath)) {
      console.error(`Missing FAQ file: content/en/faq/${slug}.json`)
      errors++
    } else {
      try {
        const faq = JSON.parse(fs.readFileSync(faqPath, 'utf8'))
        if (!Array.isArray(faq.faqs) || faq.faqs.length < 1) {
          console.error(
            `content/en/faq/${slug}.json: need a non-empty "faqs" array`
          )
          errors++
        }
      } catch (e) {
        console.error(`content/en/faq/${slug}.json: invalid JSON (${e.message})`)
        errors++
      }
    }
  }
}

if (errors) {
  console.error(`\nverify-en-guide-markdown: ${errors} problem(s)`)
  process.exit(1)
}

console.log(`verify-en-guide-markdown: OK (${Object.keys(manifest).length} guides)`)
