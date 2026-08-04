import { applyPostDisplayOverrides } from './post-display-overrides'
import { HOST_SOCIAL_ANALI, HOST_SOCIAL_DANIEL } from './host-authors-social'
import { ANALI_HOST_AVATAR_PATH, DANIEL_HOST_AVATAR_PATH } from './site-config'
import {
  normalizeRinconesAssetUrl,
  normalizeWordPressApiUrl,
} from './wp-origin-normalize'
import { fetchWpGraphql } from './wp-graphql-fetch'
import { WP_CATEGORY_PARENT_NODE_FIELDS } from './wp-category-ancestor-fields'

export const categories = [ "cenotes", "belleza", "sin", "rincones"]

const STAYWORK_HOST_BIO =
  'Host de StayWork CDMX con 280+ reseñas de huéspedes en Roma Norte y Narvarte. Más de 4 años viviendo en la Ciudad de México.'

const SPLIT_AUTHORS = [
  {
    databaseId: 2,
    name: 'Daniel Angel Fidel',
    firstName: 'Daniel',
    lastName: 'Angel Fidel',
    email: 'daniel@rinconesmexicanos.mx',
    description: STAYWORK_HOST_BIO,
    avatarUrl: DANIEL_HOST_AVATAR_PATH,
    social: HOST_SOCIAL_DANIEL,
  },
  {
    databaseId: 3,
    name: 'Analí',
    firstName: 'Analí',
    lastName: 'Chavez',
    email: 'ana@rinconesmexicanos.mx',
    description: STAYWORK_HOST_BIO,
    avatarUrl: ANALI_HOST_AVATAR_PATH,
    social: HOST_SOCIAL_ANALI,
  },
]

function getSplitAuthorBySlug(slug = '') {
  const normalized = String(slug || '')
  const hash = normalized
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return SPLIT_AUTHORS[hash % 2]
}

function assignSplitAuthorToPostNode(node: any) {
  if (!node) return
  const fiUrl = node?.featuredImage?.node?.sourceUrl
  if (fiUrl) {
    const fixed = normalizeRinconesAssetUrl(fiUrl)
    if (fixed) node.featuredImage.node.sourceUrl = fixed
  }
  applyPostDisplayOverrides(node)
  const selected = getSplitAuthorBySlug(node.slug)
  node.author = {
    node: {
      databaseId: selected.databaseId,
      name: selected.name,
      firstName: selected.firstName,
      lastName: selected.lastName,
      email: selected.email,
      description: selected.description,
      avatar: {
        url: selected.avatarUrl,
      },
      seo: {
        social: selected.social,
      },
    },
  }
}

function assignSplitAuthorsToEdges(edges: any[] = []) {
  edges.forEach((edge) => assignSplitAuthorToPostNode(edge?.node))
}

export async function fetchAPI(query = '', { variables }: Record<string, any> = {}) {
  const rawApiUrl = process.env.WORDPRESS_API_URL?.trim()
  const graphqlPostUrl =
    process.env.WORDPRESS_GRAPHQL_ENDPOINT?.trim() || rawApiUrl
  if (!graphqlPostUrl) {
    throw new Error(
      'WORDPRESS_API_URL (or WORDPRESS_GRAPHQL_ENDPOINT) is not set. Cloudflare Pages: Settings → Environment variables — add WORDPRESS_API_URL for Production *and* Preview (each environment is separate). Local: copy .env.example to .env.'
    )
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }

  if (process.env.WORDPRESS_AUTH_REFRESH_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.WORDPRESS_AUTH_REFRESH_TOKEN}`
  }

  const body = JSON.stringify({ query, variables })

  let stickyApiOrigin: string | undefined
  if (rawApiUrl) {
    try {
      stickyApiOrigin = new URL(normalizeWordPressApiUrl(rawApiUrl)).origin
    } catch {
      stickyApiOrigin = undefined
    }
  }

  // WPGraphQL Plugin must be enabled (manual redirects: see wp-graphql-fetch.ts)
  let res: Response
  try {
    res = await fetchWpGraphql(
      graphqlPostUrl,
      { headers, body },
      { stickyApiOrigin }
    )
  } catch (err) {
    // Local-first: si WordPress está caído/inaccesible, el build continúa con
    // contenido local (content/news + content/en + manifest). Las páginas que
    // solo dependen de WP quedan vacías (los consumidores usan `?.nodes || []`).
    // OJO: fetchAPI devuelve `json.data` SIN envolver — la forma vacía debe ser
    // equivalente a `{ posts: {...}, categories: {...} }`, no `{ data: {...} }`.
    console.warn(
      `[api] WordPress inaccesible (${String(err).slice(0, 120)}). Build local-first.`
    )
    return {
      posts: { edges: [], nodes: [] },
      categories: { edges: [], nodes: [] },
      users: { edges: [], nodes: [] },
    } as never
  }

  if (!res.ok) {
    const hint =
      res.status === 405
        ? ' GraphQL POST hit a host that does not run WordPress (often static Pages on the apex). If WORDPRESS_API_URL is your real WP host, add wordpress-mu-plugins/graphql-no-canonical-redirect.php to WordPress (see repo), or set WORDPRESS_GRAPHQL_ENDPOINT to a URL that returns JSON.'
        : ''
    throw new Error(
      `WordPress GraphQL HTTP ${res.status} for ${res.url}.${hint}`
    )
  }

  const text = await res.text()
  if (!text?.trim()) {
    throw new Error(
      'WordPress GraphQL returned an empty body. Check WORDPRESS_GRAPHQL_ENDPOINT and that WPGraphQL is enabled.'
    )
  }
  let json: { data?: unknown; errors?: unknown }
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error(
      `WordPress GraphQL response was not JSON (first 120 chars): ${text.slice(0, 120)}`
    )
  }
  if (json.errors) {
    console.error(json.errors)
    throw new Error('Failed to fetch API')
  }
  return json.data as any
}

export async function getPreviewPost(id, idType = 'DATABASE_ID') {
  const data = await fetchAPI(
    `
    query PreviewPost($id: ID!, $idType: PostIdType!) {
      post(id: $id, idType: $idType) {
        databaseId
        slug
        status
      }
    }`,
    {
      variables: { id, idType },
    }
  )
  return data.post
}
export async function getPageByUrL(uri) {
  const data = await fetchAPI(
    `
    query GetNodeByUri($uri: String = "${uri}" ) {
      nodeByUri(uri: $uri) {
        __typename
        ...ContentType
        ...Page
      }
    }
    
    fragment Page on Page {
      title
      content
      commentCount
      comments {
        nodes {
          id
          content
          date
          author {
            node {
              id
              name
              ... on User {
                avatar {
                  url
                }
              }
            }
          }
        }
      }
    }
    
    fragment ContentType on ContentType {
      name
      uri
      isFrontPage
      contentNodes {
        nodes {
          ...Post
        }
      }
    }
    
    fragment Post on Post {
      __typename
      id
      date
      uri
      content
      title
      ...Author
    }
    
    fragment Author on NodeWithAuthor {
      author {
        node {
          name
          avatar {
            url
          }
        }
      }
    }`,
    {
      variables: { uri },
    }
  )
  return data
}

export async function getAuthorPost(author) {
  const allPosts = await getAllPostsForHome(false)
  const authorId = Number(author)
  const edges = (allPosts?.edges || []).filter(
    ({ node }) => node?.author?.node?.databaseId === authorId
  )
  return { edges }
}

export async function getPageByUri() {
  const data = await fetchAPI(`
    {
      query {
        nodeByUri(uri: "https://andormeda.online/index.php/merida/") {
          __typename
          ...ContentType
          ...Page
        }
      }
      
      fragment Page on Page {
        title
        content
        commentCount
        comments {
          nodes {
            id
            content
            date
            author {
              node {
                id
                name
                ... on User {
                  avatar {
                    url
                  }
                }  
              }
            }
          }
        }
      }
      
      fragment ContentType on ContentType {
        name
        uri
        isFrontPage
        contentNodes {
          nodes {
            ...Post
          }
        }
      }
      
      fragment Post on Post {
        __typename
        id
        date
        uri
        content
        title
        ...Author
      }
      
      fragment Author on NodeWithAuthor {
        author {
          node {
            name
            avatar {
              url
            }
          }
        }
      }
    }
  `)
  return data?.posts
}


export async function getAllPostsWithSlug() {
  const data = await fetchAPI(`
    {
      posts(first: 10000) {
        edges {
          node {
            slug
          }
        }
      }
    }
  `)
  return data?.posts
}

export async function getAllPostFromACategory(categoryName: string) {
  const data = await fetchAPI(`
    {
      posts(first: 10000) {
        edges {
          node {
            slug
            categories {
              edges {
                node {
                  name
                  parentId
                  slug
                  description
                  categoryId
                  isTermNode
                  isRestricted
                  termGroupId
                  termTaxonomyId
                  uri
                  id
                  isContentNode
                  ${WP_CATEGORY_PARENT_NODE_FIELDS}
                }
                cursor
              }
            }
          }
        }
      }
    }
  `)
  const key = String(categoryName || '').toLowerCase()
  const res = (data?.posts?.edges || []).filter((c) => {
    const match = (c.node.categories?.edges || []).filter((e) => {
      const slug = String(e.node.slug || '').toLowerCase()
      // WP suele tener nombre "Yucatán" pero slug "yucatan"; la URL /es/cenotes/yucatan/ debe coincidir con el slug.
      return slug === key
    })
    return match.length > 0
  })
  return res.map((c) => c.node.slug)
}

export async function getAllPostWithoutACategory() {
  const data = await fetchAPI(`
    {
      posts(first: 10000) {
        edges {
          node {
            slug
            categories {
              edges {
                node {
                  name
                  parentId
                  slug
                  description
                  categoryId
                  isTermNode
                  isRestricted
                  termGroupId
                  termTaxonomyId
                  uri
                  id
                  isContentNode
                  ${WP_CATEGORY_PARENT_NODE_FIELDS}
                }
                cursor
              }
            }
          }
        }
      }
    }
  `)
  const res = (data?.posts?.edges || []).filter(c => { 
      const res = (c.node.categories?.edges || []).filter(c => {
      return c.node.name === "sin"
    })
    return res.length > 0
  })
  return res.map(c =>{ return c.node.slug})
}

export async function getAllAuthorsHasPublishedPost() {
  return SPLIT_AUTHORS.map((author) => ({
    databaseId: author.databaseId,
  }))
}

export async function getAllPostsForHome(preview) {
  const data = await fetchAPI(
    `
    query AllPosts {
      posts(first: 1000, where: { orderby: { field: DATE, order: DESC } }) {
        edges {
          node {
            title
            excerpt
            slug
            date
            featuredImage {
              node {
                sourceUrl
              }
            }
            categories {
              edges {
                node {
                  name
                  parentId
                  slug
                  description
                  categoryId
                  isTermNode
                  isRestricted
                  termGroupId
                  termTaxonomyId
                  uri
                  id
                  isContentNode
                  ${WP_CATEGORY_PARENT_NODE_FIELDS}
                }
                cursor
              }
            }
            tags {
              edges {
                node {
                  slug
                }
              }
            }
            author {
              node {
                databaseId
                description
                name
                firstName
                lastName
                email
                avatar {
                  url
                }
              }
            }
          }
        }
      }
    }
  `,
    {
      variables: {
        onlyEnabled: !preview,
        preview,
      },
    }
  )
  assignSplitAuthorsToEdges(data?.posts?.edges || [])
  return data?.posts
}

/** Fragmentos para consultas de “posts relacionados” (misma forma que tarjetas / PostList). */
const RELATED_POST_LIST_FRAGMENTS = `
    fragment RelatedAuthorFields on User {
      name
      firstName
      lastName
      databaseId
      email
      databaseId
      avatar {
        url
      }
    }
    fragment RelatedPostListFields on Post {
      databaseId
      title
      excerpt
      slug
      date
      featuredImage {
        node {
          sourceUrl
        }
      }
      author {
        node {
          ...RelatedAuthorFields
          description
          databaseId
        }
      }
      categories {
        edges {
          node {
            name
            parentId
            slug
            description
            categoryId
            isTermNode
            isRestricted
            termGroupId
            termTaxonomyId
            uri
            id
            isContentNode
            ${WP_CATEGORY_PARENT_NODE_FIELDS}
          }
          cursor
        }
      }
      tags {
        edges {
          node {
            name
            slug
          }
        }
      }
    }
`

const RELATED_TAG_SLUG_SKIP = new Set([
  'rincones-en',
  'uncategorized',
  'sin-etiqueta',
  'uncategorized-es',
])

/**
 * Tarjetas con imagen destacada: misma categoría → mismas etiquetas → recientes.
 * No requiere plugin en WordPress (solo WPGraphQL).
 */
async function fetchRelatedPostsEdges(currentSlug: string, post: any) {
  const dbId = post?.databaseId
  const sinSlug = new Set(['sin', 'uncategorized', 'sin-categoria'])
  const catIds = Array.from(
    new Set(
      (post?.categories?.edges || [])
        .filter((e: any) => {
          const slug = String(e?.node?.slug || '')
            .trim()
            .toLowerCase()
          return slug && !sinSlug.has(slug)
        })
        .map((e: any) => e?.node?.categoryId)
        .filter((id: any) => id != null && id !== '')
        .map((id: any) => parseInt(String(id), 10))
        .filter((n: number) => !Number.isNaN(n) && n > 0)
    )
  ).slice(0, 12)

  const tagSlugs = Array.from(
    new Set(
      (post?.tags?.edges || [])
        .map((e: any) => String(e?.node?.slug || '').trim().toLowerCase())
        .filter((s: string) => s && !RELATED_TAG_SLUG_SKIP.has(s))
    )
  ).slice(0, 10)

  let edges: any[] = []

  if (dbId != null && catIds.length > 0) {
    try {
      const rel = await fetchAPI(
        `
        ${RELATED_POST_LIST_FRAGMENTS}
        query RelatedByCategory($catIds: [ID], $exclude: [ID]) {
          posts(
            first: 20
            where: {
              categoryIn: $catIds
              notIn: $exclude
              orderby: { field: DATE, order: DESC }
            }
          ) {
            edges {
              node {
                ...RelatedPostListFields
              }
            }
          }
        }
      `,
        {
          variables: {
            catIds,
            exclude: [dbId],
          },
        }
      )
      edges =
        rel?.posts?.edges?.filter(
          ({ node }: any) => node && node.slug !== currentSlug
        ) || []
    } catch (e) {
      console.warn('[api] RelatedByCategory query failed, using recent only:', e)
    }
  }

  const seenSlugs = new Set<string>([currentSlug])
  for (const e of edges) {
    const s = e?.node?.slug
    if (s) seenSlugs.add(s)
  }

  if (edges.length < 6 && dbId != null && tagSlugs.length > 0) {
    try {
      const rel = await fetchAPI(
        `
        ${RELATED_POST_LIST_FRAGMENTS}
        query RelatedByTag($tagSlugs: [String], $exclude: [ID]) {
          posts(
            first: 16
            where: {
              tagSlugIn: $tagSlugs
              notIn: $exclude
              orderby: { field: DATE, order: DESC }
            }
          ) {
            edges {
              node {
                ...RelatedPostListFields
              }
            }
          }
        }
      `,
        {
          variables: {
            tagSlugs,
            exclude: [dbId],
          },
        }
      )
      const tagEdges = rel?.posts?.edges || []
      for (const e of tagEdges) {
        const s = e?.node?.slug
        if (!s || seenSlugs.has(s)) continue
        seenSlugs.add(s)
        edges.push(e)
        if (edges.length >= 12) break
      }
    } catch (e) {
      console.warn('[api] RelatedByTag query failed (tagSlugIn may be unavailable):', e)
    }
  }

  if (edges.length < 4) {
    const recentData = await fetchAPI(
      `
      ${RELATED_POST_LIST_FRAGMENTS}
      query RecentPostsForRelated {
        posts(first: 24, where: { orderby: { field: DATE, order: DESC } }) {
          edges {
            node {
              ...RelatedPostListFields
            }
          }
        }
      }
    `
    )
    const recent = recentData?.posts?.edges || []
    for (const e of recent) {
      if (edges.length >= 9) break
      const s = e?.node?.slug
      if (s && !seenSlugs.has(s)) {
        seenSlugs.add(s)
        edges.push(e)
      }
    }
  }

  return edges.slice(0, 9)
}

export async function getPostAndMorePosts(slug, preview, previewData) {
  const postPreview = preview && previewData?.post
  // The slug may be the id of an unpublished post
  const isId = Number.isInteger(Number(slug))
  const isSamePost = isId
    ? Number(slug) === postPreview.id
    : slug === postPreview.slug
  const isDraft = isSamePost && postPreview?.status === 'draft'
  const isRevision = isSamePost && postPreview?.status === 'publish'
  const data = await fetchAPI(
    `
    fragment AuthorFields on User {
      name
      firstName
      lastName
      databaseId
      email
      databaseId
      avatar {
        url
      }
    }
    fragment PostFields on Post {
      databaseId
      title
      excerpt
      slug
      date
      featuredImage {
        node {
          sourceUrl
        }
      }
      author {
        node {
          ...AuthorFields,description,databaseId
        }
      }
      categories {
        edges {
          node {
            name
            parentId
            slug
            description
            categoryId
            isTermNode
            isRestricted
            termGroupId
            termTaxonomyId
            uri
            id
            isContentNode
            ${WP_CATEGORY_PARENT_NODE_FIELDS}
          }
          cursor
        }
      } 
      tags {
        edges {
          node {
            name
            slug
          }
        }
      }
    }
    query PostBySlug($id: ID!, $idType: PostIdType!) {
      post(id: $id, idType: $idType) {
        ...PostFields
        content
        ${
          // Only some of the fields of a revision are considered as there are some inconsistencies
          isRevision
            ? `
        revisions(first: 1, where: { orderby: { field: MODIFIED, order: DESC } }) {
          edges {
            node {
              title
              excerpt
              content
              author {
                node {
                  ...AuthorFields
                }
              }
            }
          }
        }
        `
            : ''
        }
      }
    }
  `,
    {
      variables: {
        id: isDraft ? postPreview.id : slug,
        idType: isDraft ? 'DATABASE_ID' : 'SLUG',
      },
    }
  )

  // Draft posts may not have an slug
  if (isDraft) data.post.slug = postPreview.id
  // Apply a revision (changes in a published post)
  if (isRevision && data.post.revisions) {
    const revision = data.post.revisions.edges[0]?.node

    if (revision) Object.assign(data.post, revision)
    delete data.post.revisions
  }

  assignSplitAuthorToPostNode(data.post)

  const currentSlug = String(isDraft ? data.post.slug : slug)
  const relatedEdges = data.post
    ? await fetchRelatedPostsEdges(currentSlug, data.post)
    : []
  assignSplitAuthorsToEdges(relatedEdges)
  data.posts = { edges: relatedEdges }

  return data
}
