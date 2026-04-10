import {
  ABOUT_URL,
  DEFAULT_OG_IMAGE_URL,
  PUBLISHER_LOGO_URL,
  PUBLISHER_NAME,
} from '../site-config'

export type JsonLdNewsOrArticleInput = {
  /** schema.org @type */
  schemaType: 'NewsArticle' | 'Article'
  headline: string
  description: string
  /** Absolute image URLs (featured image preferred; ≥1200px wide recommended for Discover). */
  imageUrls: string[]
  datePublished: string
  dateModified: string
  authorName: string
  /** When set, JSON-LD lists multiple `Person` authors (e.g. verified hosts). */
  schemaAuthorPersons?: Array<{ name: string; url?: string }>
  canonicalUrl: string
  /** e.g. "CDMX Nomad" or "Cenotes" */
  articleSection: string
  inLanguage: 'es-MX' | 'en-US'
}

function nonEmptyImages(urls: string[]): string[] {
  const u = urls.map((s) => String(s || '').trim()).filter(Boolean)
  return u.length > 0 ? u : [DEFAULT_OG_IMAGE_URL]
}

/**
 * JSON-LD for English hub (NewsArticle) or Spanish guides (Article).
 * Safe to stringify into <script type="application/ld+json">.
 */
export function buildNewsOrArticleJsonLd(input: JsonLdNewsOrArticleInput): Record<string, unknown> {
  const {
    schemaType,
    headline,
    description,
    imageUrls,
    datePublished,
    dateModified,
    authorName,
    schemaAuthorPersons,
    canonicalUrl,
    articleSection,
    inLanguage,
  } = input

  const authorNodes =
    schemaAuthorPersons?.length ?
      schemaAuthorPersons.map((p) => ({
        '@type': 'Person' as const,
        name: p.name,
        url: (p.url && String(p.url).trim()) || ABOUT_URL,
      }))
    : [
        {
          '@type': 'Person' as const,
          name: authorName || 'Rincones Mexicanos',
          url: ABOUT_URL,
        },
      ]

  return {
    '@context': 'https://schema.org',
    '@type': schemaType,
    headline,
    description: description.slice(0, 500),
    image: nonEmptyImages(imageUrls),
    datePublished,
    dateModified,
    author: authorNodes,
    publisher: {
      '@type': 'Organization',
      name: PUBLISHER_NAME,
      logo: {
        '@type': 'ImageObject',
        url: PUBLISHER_LOGO_URL,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    isAccessibleForFree: true,
    articleSection,
    inLanguage,
    url: canonicalUrl,
  }
}

/** Map /en/{section}/ slug to a readable section label for schema. */
export function enSectionToArticleSection(section: string): string {
  if (section === 'cdmx-nomad') return 'CDMX Nomad'
  if (section === 'roma-norte') return 'Roma Norte'
  if (section === 'roma-sur') return 'Roma Sur'
  return section.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

/** First WP category name, or fallback for cenote guides. */
export function articleSectionFromWpCategories(
  categories: { edges?: Array<{ node?: { name?: string } }> } | undefined,
  fallback: string
): string {
  const name = categories?.edges?.[0]?.node?.name?.trim()
  return name || fallback
}
