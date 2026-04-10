import { fetchAPI } from './api'
import {
  EN_GUIDE_SECTION_SLUGS,
  EN_GUIDE_TAG_SLUG,
  pickEnGuideSectionFromCategoryNodes,
  type EnGuideSectionSlug,
} from './en-guide-taxonomy'
import { normalizeRinconesAssetUrl } from './wp-origin-normalize'
import type { AuthorSocial } from './author-social'
import { decodeHtmlEntities } from './decode-html-entities'
import { applyEnGuideDisplayOverrides } from './en-guide-display-overrides'
import { wpDateToIsoForSchema } from './wp-date-iso'
import { WP_CATEGORY_PARENT_NODE_FIELDS } from './wp-category-ancestor-fields'

export {
  EN_GUIDE_SECTION_SLUGS,
  EN_GUIDE_TAG_SLUG,
  collectSlugsFromCategoryNode,
  pickEnGuideSectionFromCategoryNodes,
} from './en-guide-taxonomy'
export type { EnGuideSectionSlug } from './en-guide-taxonomy'

export type EnGuidePost = {
  section: EnGuideSectionSlug
  slug: string
  title: string
  description: string
  /** HTML from WordPress (`post.content`), rendered with `PostBody`. */
  contentHtml: string
  /** Featured image from WordPress (optional). */
  featuredImage?: {
    sourceUrl: string
    /** `null` when WP has no alt (JSON-safe for getStaticProps). */
    altText: string | null
  } | null
  /** YYYY-MM-DD for display */
  date?: string
  lastmod?: string
  /** Full ISO 8601 from WP for schema / meta (preferred). */
  publishedIso?: string
  modifiedIso?: string
  author?: string
  tags?: string[]
  /** When set, used for `<title>`, `og:title`, and JSON-LD `headline` instead of `title`. */
  seoTitle?: string
  /** When set, used for meta description / OG description instead of WP excerpt. */
  seoDescription?: string
  /** Rich byline (replaces plain `author` in the article header when set). */
  byline?: {
    namesLine: string
    bio: string
    href: string
    avatars: { src: string; alt: string }[]
    schemaAuthors: { name: string; url: string }[]
    /** Per-host social icons under the byline card (e.g. Daniel vs Analí). */
    socialRows?: { name: string; social: AuthorSocial }[]
  }
}

function stripHtml(html: string) {
  return decodeHtmlEntities(
    html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  )
}

function toDateOnly(iso: string | undefined) {
  if (!iso) return undefined
  return iso.split('T')[0]
}

function loadManifestSectionBySlug(): Record<string, EnGuideSectionSlug> {
  try {
    // Node-only (build / getStaticProps). Avoid top-level `import fs` so client bundles work.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('fs') as typeof import('fs')
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require('path') as typeof import('path')
    const manifestPath = path.join(process.cwd(), 'content/en/manifest.json')
    const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Record<
      string,
      { section?: string }
    >
    const out: Record<string, EnGuideSectionSlug> = {}
    for (const [slug, meta] of Object.entries(raw)) {
      const sec = meta?.section
      if (
        sec &&
        (EN_GUIDE_SECTION_SLUGS as readonly string[]).includes(sec)
      ) {
        out[slug] = sec as EnGuideSectionSlug
      }
    }
    return out
  } catch {
    return {}
  }
}

/**
 * Fetches English hub posts from WordPress (WPGraphQL).
 * Convention: tag `rincones-en` + section category (on the term or an ancestor).
 */
export async function fetchEnGuidePostsFromWp(): Promise<EnGuidePost[]> {
  const manifestSectionBySlug = loadManifestSectionBySlug()

  const data = await fetchAPI(
    `
    query EnGuidePosts {
      posts(
        first: 200
        where: {
          tagSlugIn: ["${EN_GUIDE_TAG_SLUG}"]
          orderby: { field: DATE, order: DESC }
        }
      ) {
        nodes {
          slug
          title
          excerpt
          content
          date
          modified
          author {
            node {
              name
            }
          }
          categories {
            nodes {
              slug
              ${WP_CATEGORY_PARENT_NODE_FIELDS}
            }
          }
          tags {
            nodes {
              name
              slug
            }
          }
          featuredImage {
            node {
              sourceUrl
              altText
            }
          }
        }
      }
    }
  `
  )

  const nodes = data?.posts?.nodes || []
  const mapped: EnGuidePost[] = []

  for (const node of nodes) {
    const catNodes = node.categories?.nodes || []
    let section = pickEnGuideSectionFromCategoryNodes(catNodes)
    if (!section) {
      section = manifestSectionBySlug[node.slug]
    }
    if (!section) {
      console.warn(
        `[en-guides] Skipping "${node.slug}": assign category ${EN_GUIDE_SECTION_SLUGS.join(' or ')} (or add to content/en/manifest.json)`
      )
      continue
    }

    const excerptText = stripHtml(node.excerpt || '')
    const titlePlain = decodeHtmlEntities(node.title || '').trim()
    const fi = node.featuredImage?.node
    const post: EnGuidePost = {
      section,
      slug: node.slug,
      title: titlePlain,
      description:
        excerptText.slice(0, 320) || titlePlain || '',
      contentHtml: node.content || '',
      featuredImage: fi?.sourceUrl
        ? {
            sourceUrl:
              normalizeRinconesAssetUrl(fi.sourceUrl) || fi.sourceUrl,
            altText: fi.altText?.trim() ? fi.altText : null,
          }
        : null,
      date: toDateOnly(node.date),
      lastmod: toDateOnly(node.modified),
      publishedIso: wpDateToIsoForSchema(node.date),
      modifiedIso:
        wpDateToIsoForSchema(node.modified) ||
        wpDateToIsoForSchema(node.date),
      author: node.author?.node?.name || undefined,
      tags: (node.tags?.nodes || [])
        .map((t: { name: string }) => t.name)
        .filter(Boolean),
    }
    applyEnGuideDisplayOverrides(post)
    mapped.push(post)
  }

  return mapped
}

let buildCache: EnGuidePost[] | null = null

/** One fetch per `next build` process (paths + all EN static pages). */
export async function getEnGuidePostsCached(): Promise<EnGuidePost[]> {
  if (!buildCache) {
    buildCache = await fetchEnGuidePostsFromWp()
  }
  return buildCache
}

export function clearEnGuidePostsBuildCache() {
  buildCache = null
}
