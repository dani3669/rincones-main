#!/usr/bin/env node
/**
 * Busca una foto en Unsplash y la inserta en un post de WordPress vía REST.
 * Cumple el tracking de descarga de la API de Unsplash y añade atribución en figcaption.
 *
 * Requiere:
 *   UNSPLASH_ACCESS_KEY   → https://unsplash.com/oauth/applications (demo / producción)
 *   WORDPRESS_API_URL o WORDPRESS_REST_BASE (igual que otros scripts)
 *   WORDPRESS_REST_USER, WORDPRESS_APPLICATION_PASSWORD
 *
 * Uso:
 *   npm run wp:unsplash -- --slug mi-post --query "tulum cenote"
 *   npm run wp:unsplash -- --slug mi-post --query "cdmx street" --prepend
 *   npm run wp:unsplash -- --slug mi-post --query "playa" --featured
 *   npm run wp:unsplash -- --slug mi-post --query "yucatan" --dry-run
 *
 * Opciones:
 *   --slug SLUG     (obligatorio) slug del post en WP
 *   --query TEXT    (obligatorio) búsqueda en Unsplash
 *   --prepend       inserta el bloque al inicio del contenido (por defecto: al final)
 *   --featured      sube la imagen a la biblioteca de medios y la pone como destacada
 *   --orientation landscape | portrait | squarish
 *   --dry-run       solo muestra el bloque y la foto elegida; no llama a WP
 *
 * Tras actualizar WP: npm run build y despliegue (sitio estático).
 *
 * @see https://unsplash.com/documentation
 * @see https://help.unsplash.com/en/articles/2511315-guideline-attribution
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

function restBaseFromGraphql(graphqlUrl) {
  const u = new URL(graphqlUrl)
  return `${u.origin}/wp-json/wp/v2`
}

function resolveRestBase(env) {
  const raw = env.WORDPRESS_REST_BASE?.trim()
  if (raw) {
    const noTrail = raw.replace(/\/+$/, '')
    if (/\/wp-json\/wp\/v2$/i.test(noTrail)) return noTrail
    return `${new URL(noTrail).origin}/wp-json/wp/v2`
  }
  const site = env.WORDPRESS_SITE_URL?.trim()
  if (site) {
    const u = new URL(site.endsWith('/') ? site : `${site}/`)
    return `${u.origin}/wp-json/wp/v2`
  }
  const graphql = env.WORDPRESS_API_URL?.trim()
  if (graphql) return restBaseFromGraphql(graphql)
  return null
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

function escAttr(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
}

const UTM = 'utm_source=rinconesmexicanos&utm_medium=referral'

function buildImageSrc(photo, maxW = 1200) {
  const base = String(photo.urls?.raw || photo.urls?.full || '').trim()
  if (!base) return ''
  const sep = base.includes('?') ? '&' : '?'
  return `${base}${sep}w=${maxW}&q=80&auto=format&fit=max`
}

function buildFigcaptionHtml(photo) {
  const name = photo.user?.name || 'Autor'
  const userHtml = String(photo.user?.links?.html || 'https://unsplash.com').replace(
    /\?$/,
    ''
  )
  const photoPage = `https://unsplash.com/photos/${photo.id}?${UTM}`
  return (
    `Foto de <a href="${userHtml}?${UTM}" rel="nofollow noopener noreferrer">${name}</a> ` +
    `en <a href="https://unsplash.com/?${UTM}" rel="nofollow noopener noreferrer">Unsplash</a> ` +
    `(<a href="${photoPage}" rel="nofollow noopener noreferrer">ver foto</a>).`
  )
}

/** Bloque Gutenberg compatible (imagen externa + pie con atribución). */
function buildWpImageBlock(photo) {
  const src = buildImageSrc(photo, 1200)
  const alt = escAttr(
    photo.alt_description || photo.description || 'Fotografía de Unsplash'
  )
  const caption = buildFigcaptionHtml(photo)
  return (
    `<!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->\n` +
    `<figure class="wp-block-image size-large">` +
    `<img src="${escAttr(src)}" alt="${alt}" />` +
    `<figcaption class="wp-element-caption">${caption}</figcaption>` +
    `</figure>\n` +
    `<!-- /wp:image -->\n\n`
  )
}

function parseArgs(argv) {
  const out = {
    slug: '',
    query: '',
    prepend: false,
    featured: false,
    dryRun: false,
    orientation: '',
  }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--slug') out.slug = argv[++i] || ''
    else if (a === '--query') out.query = argv[++i] || ''
    else if (a === '--orientation') out.orientation = argv[++i] || ''
    else if (a === '--prepend') out.prepend = true
    else if (a === '--featured') out.featured = true
    else if (a === '--dry-run') out.dryRun = true
  }
  return out
}

async function unsplashSearch(accessKey, query, orientation) {
  const u = new URL('https://api.unsplash.com/search/photos')
  u.searchParams.set('query', query)
  u.searchParams.set('per_page', '5')
  if (orientation && /^(landscape|portrait|squarish)$/.test(orientation)) {
    u.searchParams.set('orientation', orientation)
  }
  const res = await fetch(u.toString(), {
    headers: { Authorization: `Client-ID ${accessKey}` },
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(
      `Unsplash ${res.status}: ${data?.errors?.join?.('; ') || JSON.stringify(data)}`
    )
  }
  const results = data.results || []
  if (!results.length) {
    throw new Error(`Unsplash: sin resultados para "${query}"`)
  }
  return results[0]
}

async function unsplashTrackDownload(downloadLocation, accessKey) {
  if (!downloadLocation) return
  const res = await fetch(downloadLocation, {
    headers: { Authorization: `Client-ID ${accessKey}` },
  })
  if (!res.ok) {
    console.warn('[unsplash] Aviso: no se pudo registrar la descarga (API):', res.status)
  }
}

async function fetchPostBySlug(env, base, slug) {
  const url = new URL(`${base}/posts`)
  url.searchParams.set('slug', slug)
  const rows = await restJson(env, 'GET', url.toString())
  if (!Array.isArray(rows) || !rows[0]?.id) {
    throw new Error(`No hay post con slug "${slug}"`)
  }
  return rows[0]
}

async function uploadFeaturedFromUrl(env, base, imageUrl, photo) {
  const imgRes = await fetch(imageUrl)
  if (!imgRes.ok) throw new Error(`Descarga imagen falló: ${imgRes.status}`)
  const buf = Buffer.from(await imgRes.arrayBuffer())
  const blob = new Blob([buf], { type: 'image/jpeg' })
  const fd = new FormData()
  fd.append('file', blob, `unsplash-${photo.id}.jpg`)
  const cap = buildFigcaptionHtml(photo).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  fd.append('title', `Unsplash — ${photo.id}`)
  fd.append('alt_text', (photo.alt_description || '').slice(0, 500))
  fd.append('caption', cap)
  const mediaUrl = `${base}/media`
  const res = await fetch(mediaUrl, {
    method: 'POST',
    headers: {
      Authorization: authHeader(
        env.WORDPRESS_REST_USER,
        env.WORDPRESS_APPLICATION_PASSWORD
      ),
    },
    body: fd,
  })
  const text = await res.text()
  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    throw new Error(`Media no-JSON (${res.status}): ${text.slice(0, 200)}`)
  }
  if (!res.ok) {
    throw new Error(`REST media ${res.status}: ${data?.message || text}`)
  }
  return data.id
}

async function main() {
  const env = loadDotEnv()
  const args = parseArgs(process.argv.slice(2))

  if (!args.slug || !args.query) {
    console.error(
      'Uso: npm run wp:unsplash -- --slug SLUG --query "términos de búsqueda" [--prepend] [--featured] [--dry-run] [--orientation landscape]'
    )
    process.exit(1)
  }

  const accessKey = String(env.UNSPLASH_ACCESS_KEY || '').trim()
  if (!accessKey) {
    console.error('Falta UNSPLASH_ACCESS_KEY en .env (https://unsplash.com/oauth/applications)')
    process.exit(1)
  }

  const user = env.WORDPRESS_REST_USER
  const appPass = env.WORDPRESS_APPLICATION_PASSWORD
  const base = resolveRestBase(env)
  if (!base || !user || !appPass) {
    console.error(
      'Faltan WORDPRESS_REST_USER, WORDPRESS_APPLICATION_PASSWORD y origen REST (WORDPRESS_API_URL, WORDPRESS_REST_BASE o WORDPRESS_SITE_URL).'
    )
    process.exit(1)
  }

  console.log(`Unsplash: buscando "${args.query}"…`)
  const photo = await unsplashSearch(accessKey, args.query, args.orientation)
  await unsplashTrackDownload(photo.links?.download_location, accessKey)

  const block = buildWpImageBlock(photo)
  const srcPreview = buildImageSrc(photo, 1200)

  if (args.dryRun) {
    console.log('\n--- Foto elegida ---')
    console.log('ID:', photo.id, '| por:', photo.user?.name)
    console.log('URL imagen:', srcPreview)
    console.log('\n--- Bloque WP (raw) ---\n')
    console.log(block)
    return
  }

  const post = await fetchPostBySlug(env, base, args.slug)
  const raw =
    typeof post.content === 'string'
      ? post.content
      : String(post.content?.raw || '')
  const merged = args.prepend ? `${block}${raw}` : `${raw}${block}`

  const body = { content: merged }

  if (args.featured) {
    console.log('Subiendo imagen destacada a la biblioteca de medios…')
    const mediaId = await uploadFeaturedFromUrl(
      env,
      base,
      buildImageSrc(photo, 1920),
      photo
    )
    body.featured_media = mediaId
    console.log('Media ID:', mediaId)
  }

  await restJson(env, 'PATCH', `${base}/posts/${post.id}`, body)
  console.log(`Listo: post "${args.slug}" actualizado (id ${post.id}).`)
  if (!args.featured) {
    console.log(
      'Sugerencia: revisa en wp-admin la imagen destacada si aún no tenías una.'
    )
  }
  console.log(
    'Recuerda: `npm run build` y despliegue para ver cambios en rinconesmexicanos.mx.'
  )
}

main().catch((e) => {
  console.error(e.message || e)
  process.exit(1)
})
