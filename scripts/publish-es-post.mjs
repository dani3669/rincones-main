#!/usr/bin/env node
/**
 * Crear o actualizar entradas en español en WordPress (REST API).
 * Útil para guías de cenotes u otros posts que lee Next en build vía WPGraphQL.
 *
 * Requiere en .env:
 *   WORDPRESS_API_URL=https://tu-sitio/graphql/
 *   WORDPRESS_REST_USER=...
 *   WORDPRESS_APPLICATION_PASSWORD=...
 *
 * Uso:
 *   node scripts/publish-es-post.mjs cenote-san-isidro
 *   node scripts/publish-es-post.mjs slug-uno slug-otro
 *   node scripts/publish-es-post.mjs --all
 *
 * Metadatos y rutas .md: content/es/cenotes-posts-manifest.json
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { marked } from 'marked'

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

function restBaseFromGraphql(graphqlUrl) {
  const u = new URL(graphqlUrl)
  return `${u.origin}/wp-json/wp/v2`
}

function authHeader(user, appPassword) {
  const pass = String(appPassword).replace(/\s+/g, '')
  const token = Buffer.from(`${user}:${pass}`).toString('base64')
  return `Basic ${token}`
}

async function restJson(env, method, url, body) {
  const headers = {
    Authorization: authHeader(
      env.WORDPRESS_REST_USER,
      env.WORDPRESS_APPLICATION_PASSWORD
    ),
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    throw new Error(`REST no-JSON (${res.status}): ${text.slice(0, 200)}`)
  }
  if (!res.ok) {
    const msg = data?.message || data?.code || text
    throw new Error(`REST ${res.status}: ${msg}`)
  }
  return data
}

async function resolveCategoryId(env, base, slug, friendlyName) {
  const q = new URL(`${base}/categories`)
  q.searchParams.set('slug', slug)
  const found = await restJson(env, 'GET', q.toString())
  if (Array.isArray(found) && found[0]?.id) return found[0].id
  const origin = new URL(base.replace(/\/wp\/v2\/?$/, '')).origin
  throw new Error(
    `No existe la categoría con slug "${slug}". Créala en WordPress:\n` +
      `  Entradas → Categorías → nombre "${friendlyName}", slug "${slug}"\n` +
      `  ${origin}/wp-admin/edit-tags.php?taxonomy=category`
  )
}

async function resolveTagId(env, base, slug, friendlyName, required = true) {
  const q = new URL(`${base}/tags`)
  q.searchParams.set('slug', slug)
  const found = await restJson(env, 'GET', q.toString())
  if (Array.isArray(found) && found[0]?.id) return found[0].id
  if (!required) return null
  const origin = new URL(base.replace(/\/wp\/v2\/?$/, '')).origin
  throw new Error(
    `No existe la etiqueta "${slug}". Créala en WP o quítala del manifest.\n` +
      `  ${origin}/wp-admin/edit-tags.php?taxonomy=post_tag`
  )
}

/**
 * @param {object} opts
 * @param {boolean} [opts.batch] — menos ruido en consola (sin repetir nota de deploy)
 */
async function publishSinglePost(key, env, base, manifest, graphqlUrl, opts = {}) {
  const batch = Boolean(opts.batch)
  const manifestPath = path.join(root, 'content', 'es', 'cenotes-posts-manifest.json')
  const meta = manifest[key]
  if (!meta) {
    throw new Error(`Unknown key "${key}". Add it to ${manifestPath}`)
  }

  const mdPath = path.join(root, meta.mdPath)
  if (!fs.existsSync(mdPath)) {
    throw new Error(`Missing file: ${mdPath}`)
  }

  const markdown = fs.readFileSync(mdPath, 'utf8')
  const content = marked.parse(markdown)

  const categorySlug = meta.categorySlug
  const categoryLabel = meta.categoryLabel || categorySlug
  if (!categorySlug) {
    throw new Error(`manifest.categorySlug is required for "${key}"`)
  }

  const categoryId = await resolveCategoryId(env, base, categorySlug, categoryLabel)

  const extraCategoryIds = []
  for (const slug of meta.extraCategorySlugs || []) {
    const id = await resolveCategoryId(
      env,
      base,
      slug,
      meta.extraCategoryLabels?.[slug] || slug
    )
    if (id && !extraCategoryIds.includes(id)) extraCategoryIds.push(id)
  }

  const categoryIds = [categoryId, ...extraCategoryIds].filter(
    (id, i, a) => a.indexOf(id) === i
  )

  const tagIds = []
  for (const tagSlug of meta.extraTagSlugs || []) {
    const id = await resolveTagId(
      env,
      base,
      tagSlug,
      tagSlug.replace(/-/g, ' '),
      false
    )
    if (id) tagIds.push(id)
  }

  const postPayload = {
    title: { raw: meta.title },
    slug: key,
    status: 'publish',
    content: { raw: content },
    categories: categoryIds,
    tags: tagIds,
  }
  if (meta.excerpt) {
    postPayload.excerpt = { raw: meta.excerpt }
  }

  const search = new URL(`${base}/posts`)
  search.searchParams.set('slug', key)
  const existing = await restJson(env, 'GET', search.toString())

  let result
  if (Array.isArray(existing) && existing[0]?.id) {
    result = await restJson(
      env,
      'POST',
      `${base}/posts/${existing[0].id}`,
      postPayload
    )
    console.log(`[${key}] Updated post id=${result.id}`)
  } else {
    result = await restJson(env, 'POST', `${base}/posts`, postPayload)
    console.log(`[${key}] Created post id=${result.id}`)
  }

  const verifyUrl = `${base}/posts/${result.id}?context=edit`
  const verified = await restJson(env, 'GET', verifyUrl)
  const savedRaw = verified?.content?.raw ?? ''
  const preview = savedRaw.replace(/\s+/g, ' ').trim().slice(0, 120)
  console.log(
    `[${key}] Verificación REST: post_content length=${savedRaw.length}` +
      (preview ? ` · inicio: "${preview}…"` : ' · ⚠ vacío: revisa permisos del usuario o plugins REST')
  )
  console.log(
    `[${key}] Edit: ${new URL(graphqlUrl).origin}/wp-admin/post.php?post=${result.id}&action=edit`
  )

  if (!batch) {
    console.log(
      '\nNota: rinconesmexicanos.mx es estático (Next export). Los cambios en WP no se ven en la web' +
        ' hasta volver a ejecutar `npm run build` y desplegar (p. ej. Cloudflare Pages).'
    )
    console.log(
      'Comprueba el contenido en WP: Entradas → editar el post, o abre la vista previa desde el admin.'
    )
  }
}

function printUsage() {
  console.error(`Usage:
  npm run wp:publish-es -- <slug> [<slug> ...]
  npm run wp:publish-es-all

  Or directly:
  node scripts/publish-es-post.mjs cenote-san-isidro
  node scripts/publish-es-post.mjs slug-a slug-b
  node scripts/publish-es-post.mjs --all`)
}

async function main() {
  const argv = process.argv.slice(2)
  if (argv.length === 0 || argv[0] === '-h' || argv[0] === '--help') {
    printUsage()
    process.exit(argv.length === 0 ? 1 : 0)
  }

  const env = { ...process.env, ...loadDotEnv() }
  const graphqlUrl = env.WORDPRESS_API_URL
  const user = env.WORDPRESS_REST_USER
  const appPass = env.WORDPRESS_APPLICATION_PASSWORD

  const missing = []
  if (!graphqlUrl) missing.push('WORDPRESS_API_URL')
  if (!user) missing.push('WORDPRESS_REST_USER')
  if (!appPass) missing.push('WORDPRESS_APPLICATION_PASSWORD')
  if (missing.length) {
    console.error(`Missing in .env: ${missing.join(', ')}`)
    process.exit(1)
  }

  const base = restBaseFromGraphql(graphqlUrl)

  const meUrl = `${base}/users/me`
  const me = await fetch(meUrl, {
    headers: { Authorization: authHeader(user, appPass) },
  })
  if (!me.ok) {
    console.error('REST auth failed. Use an Application Password in WORDPRESS_APPLICATION_PASSWORD.')
    process.exit(1)
  }

  const manifestPath = path.join(root, 'content', 'es', 'cenotes-posts-manifest.json')
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

  let keys
  if (argv[0] === '--all') {
    keys = Object.keys(manifest).sort()
    if (keys.length === 0) {
      console.error('Manifest has no entries:', manifestPath)
      process.exit(1)
    }
    console.log(`Publishing ${keys.length} post(s) from manifest: ${keys.join(', ')}\n`)
  } else {
    keys = argv
  }

  marked.setOptions({ gfm: true, breaks: false })

  const batch = keys.length > 1 || argv[0] === '--all'
  const failures = []

  for (const key of keys) {
    try {
      await publishSinglePost(key, env, base, manifest, graphqlUrl, { batch })
    } catch (e) {
      console.error(`[${key}] ERROR:`, e.message || e)
      failures.push(key)
    }
    if (batch && keys.indexOf(key) < keys.length - 1) {
      console.log('')
    }
  }

  if (batch) {
    console.log(
      '\nNota: rinconesmexicanos.mx es estático (Next export). Tras actualizar WP, ejecuta `npm run build` y despliega.'
    )
  }

  if (failures.length) {
    console.error(`\nFallidos (${failures.length}): ${failures.join(', ')}`)
    process.exit(1)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
