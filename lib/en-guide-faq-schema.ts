/**
 * FAQPage JSON-LD for English hub articles: one JSON file per post under
 * `content/en/faq/<slug>.json` (same slug as manifest / WordPress).
 * Call `loadEnGuideFaqJsonLd` only from getStaticProps (Node fs).
 */

import fs from 'fs'
import path from 'path'

export type EnGuideFaqPair = { question: string; answer: string }

type FaqFileShape = { faqs: EnGuideFaqPair[] }

export function buildFaqPageJsonLd(
  pairs: EnGuideFaqPair[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pairs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  }
}

/**
 * Reads `content/en/faq/<slug>.json`. Returns null if missing or invalid.
 */
export function loadEnGuideFaqJsonLd(
  slug: string
): Record<string, unknown> | null {
  const file = path.join(process.cwd(), 'content', 'en', 'faq', `${slug}.json`)
  if (!fs.existsSync(file)) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return null
  }
  if (!parsed || typeof parsed !== 'object' || !('faqs' in parsed)) return null
  const raw = (parsed as FaqFileShape).faqs
  if (!Array.isArray(raw) || raw.length === 0) return null

  const pairs: EnGuideFaqPair[] = []
  for (const item of raw) {
    if (
      item &&
      typeof item === 'object' &&
      typeof (item as EnGuideFaqPair).question === 'string' &&
      typeof (item as EnGuideFaqPair).answer === 'string'
    ) {
      const q = (item as EnGuideFaqPair).question.trim()
      const a = (item as EnGuideFaqPair).answer.trim()
      if (q && a) pairs.push({ question: q, answer: a })
    }
  }
  if (!pairs.length) return null
  return buildFaqPageJsonLd(pairs)
}
