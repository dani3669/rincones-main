import { getEnGuidePostsCached } from './en-guides-wp'
import type { EnGuidePost } from './en-guides-wp'

export type { EnGuidePost, EnGuideSectionSlug } from './en-guides-wp'
export { EN_GUIDE_SECTION_SLUGS, EN_GUIDE_TAG_SLUG } from './en-guides-wp'

export { loadEnGuideFaqJsonLd } from './en-guide-faq-schema'

export async function getEnGuidePosts(): Promise<EnGuidePost[]> {
  return getEnGuidePostsCached()
}

export async function getEnPost(
  section: string,
  slug: string
): Promise<EnGuidePost | undefined> {
  const all = await getEnGuidePostsCached()
  return all.find((post) => post.section === section && post.slug === slug)
}

export async function getEnPostsBySection(
  section: string
): Promise<EnGuidePost[]> {
  const all = await getEnGuidePostsCached()
  return all.filter((post) => post.section === section)
}

export async function getEnSections(): Promise<string[]> {
  const all = await getEnGuidePostsCached()
  return Array.from(new Set(all.map((p) => p.section)))
}

/** Related EN guides: same `/en/{section}/` first, then other sections, newest first. */
export function pickRelatedEnGuides(
  all: EnGuidePost[],
  section: string,
  slug: string,
  limit = 6
): EnGuidePost[] {
  const rest = all.filter((p) => p.slug !== slug)
  const same = rest.filter((p) => p.section === section)
  const other = rest.filter((p) => p.section !== section)
  const byNewest = (a: EnGuidePost, b: EnGuidePost) =>
    String(b.publishedIso || b.date || '').localeCompare(
      String(a.publishedIso || a.date || '')
    )
  same.sort(byNewest)
  other.sort(byNewest)
  return [...same, ...other].slice(0, limit)
}
