/** Posts with this tag are listed under /en/… on the Next site (build-time WPGraphQL). */
export const EN_GUIDE_TAG_SLUG = 'rincones-en'

/** Category slug on the WordPress post must match one of these → maps to /en/{section}/… */
export const EN_GUIDE_SECTION_SLUGS = ['cdmx-nomad', 'roma-norte', 'roma-sur'] as const

export type EnGuideSectionSlug = (typeof EN_GUIDE_SECTION_SLUGS)[number]

/** Walk category node + parents; collect slug at each level (lowercase). */
export function collectSlugsFromCategoryNode(node: any): string[] {
  const out: string[] = []
  let cur: any = node
  let guard = 0
  while (cur && guard++ < 12) {
    const s = String(cur.slug || '').trim().toLowerCase()
    if (s) out.push(s)
    cur = cur.parent?.node
  }
  return out
}

/** Resolve EN hub section from WP category nodes (direct slug or ancestor). */
export function pickEnGuideSectionFromCategoryNodes(
  nodes: any[] | undefined | null
): EnGuideSectionSlug | undefined {
  const set = new Set<string>()
  for (const n of nodes || []) {
    if (!n) continue
    for (const s of collectSlugsFromCategoryNode(n)) {
      set.add(s)
    }
  }
  return EN_GUIDE_SECTION_SLUGS.find((s) => set.has(s))
}
