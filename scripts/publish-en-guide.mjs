#!/usr/bin/env node
/**
 * Publish / update an English hub article in WordPress (REST API).
 * Next.js reads these at build time via WPGraphQL (tag: rincones-en + section category).
 *
 * Prerrequisitos en .env:
 *   WORDPRESS_API_URL=https://tu-sitio/graphql/
 *   WORDPRESS_REST_USER=tu_usuario_wp
 *   WORDPRESS_APPLICATION_PASSWORD=xxxx xxxx xxxx (Application Passwords)
 *
 * Uso:
 *   node scripts/publish-en-guide.mjs airport-transportation-cdmx
 *   node scripts/publish-en-guide.mjs --dry-run --all
 *   node scripts/publish-en-guide.mjs --dry-run airport-transportation-cdmx
 *
 * Tras un publish exitoso se actualiza content/en/published-hashes.json (sha256 del .md)
 * para CI / dry-run: detectar cambios y no pisar WP sin querer.
 *
 * Opcional en manifest.json (por artículo):
 *   featuredMediaId: 123  → ID de adjunto en WP para imagen destacada (si no, se conserva la que ya tenga el post).
 */

import crypto from 'crypto'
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

/** Muchos hostings bloquean POST en taxonomías; solo buscamos por slug. */
async function resolveCategoryId(env, base, slug, friendlyName) {
  const q = new URL(`${base}/categories`)
  q.searchParams.set('slug', slug)
  const found = await restJson(env, 'GET', q.toString())
  if (Array.isArray(found) && found[0]?.id) return found[0].id
  const origin = new URL(base.replace(/\/wp\/v2\/?$/, '')).origin
  console.error(
    `\nNo existe la categoría con slug "${slug}". Créala en WordPress (una vez):\n` +
      `  Entradas → Categorías → Añadir: nombre "${friendlyName}", slug "${slug}"\n` +
      `  Luego vuelve a ejecutar este script.\n` +
      `  Admin: ${origin}/wp-admin/edit-tags.php?taxonomy=category\n`
  )
  process.exit(1)
}

async function resolveTagId(env, base, slug, friendlyName, required = true) {
  const q = new URL(`${base}/tags`)
  q.searchParams.set('slug', slug)
  const found = await restJson(env, 'GET', q.toString())
  if (Array.isArray(found) && found[0]?.id) return found[0].id
  if (!required) return null
  const origin = new URL(base.replace(/\/wp\/v2\/?$/, '')).origin
  console.error(
    `\nNo existe la etiqueta con slug "${slug}". Créala en WordPress (una vez):\n` +
      `  Entradas → Etiquetas → Añadir: nombre "${friendlyName}", slug "${slug}"\n` +
      `  Luego vuelve a ejecutar este script.\n` +
      `  Admin: ${origin}/wp-admin/edit-tags.php?taxonomy=post_tag\n`
  )
  process.exit(1)
}

const SECTION_LABELS = {
  'cdmx-nomad': 'CDMX Nomad',
  'roma-norte': 'Roma Norte',
  'roma-sur': 'Roma Sur',
}

function sha256Utf8(s) {
  return crypto.createHash('sha256').update(s, 'utf8').digest('hex')
}

function hashesFilePath() {
  return path.join(root, 'content', 'en', 'published-hashes.json')
}

function readPublishedHashes() {
  const p = hashesFilePath()
  if (!fs.existsSync(p)) return {}
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'))
  } catch {
    return {}
  }
}

function writePublishedHashes(obj) {
  fs.writeFileSync(hashesFilePath(), JSON.stringify(obj, null, 2) + '\n', 'utf8')
}

function parseArgs(argv) {
  const flags = new Set()
  const positionals = []
  for (const a of argv) {
    if (a === '--dry-run' || a === '--all') flags.add(a)
    else if (a.startsWith('--')) flags.add(a)
    else positionals.push(a)
  }
  return { flags, positionals }
}

function runDryRun(manifest, keys) {
  const stored = readPublishedHashes()
  let changed = 0
  for (const key of keys) {
    if (!manifest[key]) {
      console.error(`Unknown article key "${key}". Add it to content/en/manifest.json`)
      process.exit(1)
    }
    const mdPath = path.join(root, 'content', 'en', `${key}.md`)
    if (!fs.existsSync(mdPath)) {
      console.error(`Missing markdown file: ${mdPath}`)
      process.exit(1)
    }
    const markdown = fs.readFileSync(mdPath, 'utf8')
    const h = sha256Utf8(markdown)
    const prev = stored[key]?.sha256
    const isNew = prev == null
    const diff = isNew || prev !== h
    if (diff) changed++
    const status = diff
      ? isNew
        ? 'no recorded hash (first run or new guide)'
        : 'CHANGED vs published-hashes.json'
      : 'unchanged'
    console.log(`${key}: ${status}`)
    console.log(`  sha256=${h}`)
    if (!isNew) console.log(`  previous=${prev}`)
  }
  console.log(
    `\nSummary: ${changed}/${keys.length} guide(s) would update WordPress body (or have no prior hash).`
  )
}

async function main() {
  const { flags, positionals } = parseArgs(process.argv.slice(2))
  const manifestPath = path.join(root, 'content', 'en', 'manifest.json')
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

  if (flags.has('--dry-run')) {
    const keys = flags.has('--all')
      ? Object.keys(manifest)
      : positionals
    if (!keys.length) {
      console.error(
        'Usage: node scripts/publish-en-guide.mjs --dry-run --all\n' +
          '       node scripts/publish-en-guide.mjs --dry-run <slug> [<slug> ...]'
      )
      process.exit(1)
    }
    runDryRun(manifest, keys)
    return
  }

  const key = positionals[0]
  if (!key || flags.has('--all')) {
    console.error('Usage: node scripts/publish-en-guide.mjs <slug-key>')
    console.error('Example: node scripts/publish-en-guide.mjs airport-transportation-cdmx')
    console.error('Dry-run:  node scripts/publish-en-guide.mjs --dry-run --all')
    process.exit(1)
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
    const detail = await me.text()
    console.error(
      'WordPress REST no reconoce el usuario (la contraseña de acceso al admin no sirve para la API).'
    )
    console.error(
      'Crea una «Application password» en WP: Usuarios → Tu perfil → Application passwords, y pégala en WORDPRESS_APPLICATION_PASSWORD.'
    )
    console.error(`GET /users/me → ${me.status} ${detail.slice(0, 200)}`)
    process.exit(1)
  }
  const meta = manifest[key]
  if (!meta) {
    console.error(`Unknown article key "${key}". Add it to content/en/manifest.json`)
    process.exit(1)
  }

  const mdPath = path.join(root, 'content', 'en', `${key}.md`)
  if (!fs.existsSync(mdPath)) {
    console.error(`Missing markdown file: ${mdPath}`)
    process.exit(1)
  }

  const markdown = fs.readFileSync(mdPath, 'utf8')
  marked.setOptions({ gfm: true, breaks: false })
  const content = marked.parse(markdown)

  const section = meta.section
  if (!SECTION_LABELS[section]) {
    console.error(`Invalid section "${section}" in manifest`)
    process.exit(1)
  }

  const categoryId = await resolveCategoryId(
    env,
    base,
    section,
    SECTION_LABELS[section]
  )
  const hubTagId = await resolveTagId(
    env,
    base,
    'rincones-en',
    'Rincones EN',
    true
  )

  const extraTagIds = []
  for (const tagSlug of meta.extraTagSlugs || []) {
    const id = await resolveTagId(
      env,
      base,
      tagSlug,
      tagSlug.replace(/-/g, ' '),
      false
    )
    if (id) extraTagIds.push(id)
  }

  const tagIds = [hubTagId, ...extraTagIds]

  const postPayload = {
    title: { raw: meta.title },
    slug: key,
    status: 'publish',
    content: { raw: content },
    categories: [categoryId],
    tags: tagIds,
  }
  if (meta.excerpt) {
    postPayload.excerpt = { raw: meta.excerpt }
  }

  const search = new URL(`${base}/posts`)
  search.searchParams.set('slug', key)
  const existing = await restJson(env, 'GET', search.toString())

  let featuredMediaToSend = undefined
  if (typeof meta.featuredMediaId === 'number' && meta.featuredMediaId > 0) {
    featuredMediaToSend = meta.featuredMediaId
  } else if (Array.isArray(existing) && existing[0]?.id) {
    const current = await restJson(
      env,
      'GET',
      `${base}/posts/${existing[0].id}?context=edit`
    )
    if (current.featured_media && Number(current.featured_media) > 0) {
      featuredMediaToSend = current.featured_media
    }
  }
  if (featuredMediaToSend != null) {
    postPayload.featured_media = featuredMediaToSend
  }

  let result
  if (Array.isArray(existing) && existing[0]?.id) {
    result = await restJson(
      env,
      'POST',
      `${base}/posts/${existing[0].id}`,
      postPayload
    )
    console.log(`Updated post id=${result.id} slug=${result.slug}`)
  } else {
    result = await restJson(env, 'POST', `${base}/posts`, postPayload)
    console.log(`Created post id=${result.id} slug=${result.slug}`)
  }

  console.log(`Edit: ${new URL(graphqlUrl).origin}/wp-admin/post.php?post=${result.id}&action=edit`)

  const hashes = readPublishedHashes()
  hashes[key] = {
    sha256: sha256Utf8(markdown),
    updatedAt: new Date().toISOString(),
  }
  writePublishedHashes(hashes)
  console.log(`Recorded markdown hash in content/en/published-hashes.json`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
