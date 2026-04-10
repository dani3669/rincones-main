#!/usr/bin/env node
/**
 * Comprueba que los slugs del manifiesto EN/ES existen en WordPress (publicados)
 * y resume rutas estáticas esperadas. Requiere WORDPRESS_API_URL en .env.
 *
 * Uso: node scripts/audit-manifest-vs-wp.mjs
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

function loadDotEnv() {
  const p = path.join(root, '.env')
  if (!fs.existsSync(p)) return {}
  const out = {}
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const eq = t.indexOf('=')
    if (eq === -1) continue
    const k = t.slice(0, eq).trim()
    let v = t.slice(eq + 1).trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    out[k] = v
  }
  return out
}

async function fetchGraphql(url, query) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  })
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error(`GraphQL no-JSON: ${text.slice(0, 200)}`)
  }
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join('; '))
  }
  return json.data
}

const EN_TAG = 'rincones-en'
const EN_SECTIONS = new Set(['cdmx-nomad', 'roma-norte', 'roma-sur'])
const REGIONS = new Set(['merida', 'tulum', 'valladolid', 'yucatan'])

function classifyPost(node) {
  const slug = node.slug
  const tagSlugs = new Set((node.tags?.nodes || []).map((t) => t.slug))
  const catSlugs = new Set((node.categories?.nodes || []).map((c) => c.slug))

  if (slug === 'canon-sumidero-chiapas') {
    return { primary: '/es/cenotes/canon-sumidero-chiapas', extra: ['/posts/canon-sumidero-chiapas'] }
  }

  if (tagSlugs.has(EN_TAG)) {
    const section = [...EN_SECTIONS].find((s) => catSlugs.has(s))
    if (section) {
      return { primary: `/en/${section}/${slug}`, extra: [] }
    }
    return {
      primary: `/posts/${slug}`,
      extra: [],
      warn: `Etiqueta ${EN_TAG} sin categoría ${[...EN_SECTIONS].join('/')}: cae en /posts/ (revisa WP si debería ser /en/...)`,
    }
  }

  const region = [...REGIONS].find((r) => catSlugs.has(r))
  if (region) {
    return {
      primary: `/es/cenotes/${region}/${slug}`,
      extra: [`/posts/${slug}`],
    }
  }

  return { primary: `/posts/${slug}`, extra: [] }
}

async function main() {
  const env = { ...process.env, ...loadDotEnv() }
  const url =
    env.WORDPRESS_GRAPHQL_ENDPOINT?.trim() || env.WORDPRESS_API_URL?.trim()
  if (!url) {
    console.error('Falta WORDPRESS_API_URL en .env')
    process.exit(1)
  }

  const enManifest = JSON.parse(
    fs.readFileSync(path.join(root, 'content/en/manifest.json'), 'utf8')
  )
  const esManifest = JSON.parse(
    fs.readFileSync(
      path.join(root, 'content/es/cenotes-posts-manifest.json'),
      'utf8'
    )
  )

  const query = `
    {
      posts(first: 2000, where: { orderby: { field: SLUG, order: ASC } }) {
        nodes {
          slug
          status
          tags { nodes { slug } }
          categories { nodes { slug } }
        }
      }
    }
  `

  const data = await fetchGraphql(url, query)
  const nodes = data?.posts?.nodes || []
  const bySlug = new Map(nodes.map((n) => [n.slug, n]))

  console.log(`WordPress: ${nodes.length} entradas (posts first:2000)\n`)

  let exit = 0

  console.log('--- Manifiesto EN (content/en/manifest.json) ---')
  for (const slug of Object.keys(enManifest).sort()) {
    const node = bySlug.get(slug)
    if (!node) {
      console.log(`  ✗ FALTA EN WP: ${slug}`)
      exit = 1
      continue
    }
    if (node.status && node.status !== 'publish') {
      console.log(`  ⚠ ${slug} estado=${node.status}`)
    }
    const { primary, warn } = classifyPost(node)
    const ok = primary.startsWith('/en/')
    if (!ok) {
      console.log(
        `  ⚠ ${slug}: en manifiesto EN pero ruta construida=${primary} (¿tag ${EN_TAG} + categoría sección?)`
      )
      exit = 1
    } else {
      console.log(`  ✓ ${slug} → ${primary}`)
    }
    if (warn) console.log(`      ${warn}`)
  }

  console.log('\n--- Manifiesto ES (content/es/cenotes-posts-manifest.json) ---')
  for (const slug of Object.keys(esManifest).sort()) {
    const meta = esManifest[slug]
    const node = bySlug.get(slug)
    if (!node) {
      console.log(`  ✗ FALTA EN WP: ${slug}`)
      exit = 1
      continue
    }
    const needCat = meta.categorySlug
    const catSlugs = new Set((node.categories?.nodes || []).map((c) => c.slug))
    if (!catSlugs.has(needCat)) {
      console.log(
        `  ⚠ ${slug}: manifiesto pide categoría "${needCat}"; WP tiene: ${[...catSlugs].join(', ') || '(ninguna)'}`
      )
      exit = 1
    }
    const { primary } = classifyPost(node)
    const ok = primary === `/es/cenotes/${needCat}/${slug}`
    if (!ok) {
      console.log(
        `  ⚠ ${slug}: ruta esperada /es/cenotes/${needCat}/${slug} vs clasificación ${primary}`
      )
      exit = 1
    } else {
      console.log(`  ✓ ${slug} → ${primary}`)
    }
  }

  console.log('\n--- Etiqueta rincones-en sin categoría de sección (revisar) ---')
  let orphanish = 0
  for (const node of nodes) {
    const tagSlugs = new Set((node.tags?.nodes || []).map((t) => t.slug))
    if (!tagSlugs.has(EN_TAG)) continue
    const catSlugs = new Set((node.categories?.nodes || []).map((c) => c.slug))
    const hasSection = [...EN_SECTIONS].some((s) => catSlugs.has(s))
    if (!hasSection) {
      console.log(
        `  • ${node.slug} → solo /posts/ (añade categoría cdmx-nomad|roma-norte|roma-sur para /en/)`
      )
      orphanish++
    }
  }
  if (!orphanish) console.log('  (ninguno)')

  process.exit(exit)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
