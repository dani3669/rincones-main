import { categories as topLevelCategories } from './api'
import {
  EN_GUIDE_TAG_SLUG,
  pickEnGuideSectionFromCategoryNodes,
} from './en-guide-taxonomy'

const CENOTE_REGIONS = new Set(['merida', 'tulum', 'valladolid', 'yucatan'])

function normalize(value = '') {
  return String(value || '').trim().toLowerCase()
}

function getPostNode(postOrNode: any = {}) {
  return postOrNode?.node ? postOrNode.node : postOrNode
}

function getCleanSegments(uri = '') {
  return String(uri || '')
    .split('/')
    .filter(Boolean)
    .filter((segment) => segment !== 'index.php' && segment !== 'category')
}

function pickEnGuideSection(categoryEdges: any[] = []) {
  const nodes = categoryEdges.map((e) => e?.node).filter(Boolean)
  return pickEnGuideSectionFromCategoryNodes(nodes)
}

function postHasEnGuideTag(post: any) {
  const tagEdges = post?.tags?.edges || []
  return tagEdges.some(
    (e: any) => normalize(e?.node?.slug) === normalize(EN_GUIDE_TAG_SLUG)
  )
}

/** True when the post is an English guide hub article (`/en/{section}/{slug}`). */
export function isEnglishGuidePost(postOrNode: any = {}): boolean {
  const post = getPostNode(postOrNode)
  const edges = post?.categories?.edges || []
  return postHasEnGuideTag(post) && Boolean(pickEnGuideSection(edges))
}

/**
 * WordPress posts tagged `rincones-en` + section category → canonical URL on the Next site is `/en/{section}/{slug}`, not `/posts/…`.
 */
export function buildPostHref(postOrNode: any = {}) {
  const post = getPostNode(postOrNode)
  const slug = post?.slug

  if (!slug) {
    return '/'
  }

  /** Cañón del Sumidero — canonical on-site URL (see pages/es/cenotes/canon-sumidero-chiapas). */
  if (slug === 'canon-sumidero-chiapas') {
    return '/es/cenotes/canon-sumidero-chiapas'
  }

  /** Caverna Maya — canonical bajo ES / yucatán (evita /posts/… en tarjetas del home). */
  if (slug === 'caverna-maya') {
    return '/es/cenotes/yucatan/caverna-maya'
  }

  const edges = post?.categories?.edges || []
  if (postHasEnGuideTag(post)) {
    const section = pickEnGuideSection(edges)
    if (section) {
      return `/en/${section}/${slug}`
    }
  }
  const cenoteRegion = edges.find((edge: any) => {
    const parentName = normalize(edge?.node?.parent?.node?.name)
    const regionSlug = normalize(edge?.node?.slug || edge?.node?.name)
    return parentName === 'cenotes' && CENOTE_REGIONS.has(regionSlug)
  })

  if (cenoteRegion?.node) {
    const region = normalize(cenoteRegion.node.slug || cenoteRegion.node.name)
    return `/es/cenotes/${region}/${slug}`
  }

  const categoryCandidate = edges.find((edge: any) => {
    const name = normalize(edge?.node?.name)
    return !topLevelCategories.includes(name) && edge?.node?.uri
  })

  if (!categoryCandidate?.node?.uri) {
    return `/posts/${slug}`
  }

  const segments = getCleanSegments(categoryCandidate.node.uri)

  if (segments[0] === 'es' && segments[1] === 'cenotes' && segments[2]) {
    return `/es/cenotes/${segments[2]}/${slug}`
  }

  if (segments[0] === 'cenotes' && segments[1]) {
    return `/es/cenotes/${segments[1]}/${slug}`
  }

  if (segments[0] === 'en' && segments[1]) {
    return `/en/${segments[1]}/${slug}`
  }

  if (segments.length < 2) {
    return `/posts/${slug}`
  }

  return `/${segments.slice(-2).join('/')}/${slug}`
}
