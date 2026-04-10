#!/usr/bin/env node
/**
 * Comprueba GraphQL + REST contra WordPress (.env): plugins EWWW y hosts de URLs de imagen.
 * No imprime credenciales.
 *
 * Uso: node scripts/verify-wp-images.mjs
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

function authHeader(user, appPassword) {
  const pass = String(appPassword).replace(/\s+/g, '')
  const token = Buffer.from(`${user}:${pass}`).toString('base64')
  return `Basic ${token}`
}

function hostOf(url) {
  try {
    return new URL(url).hostname
  } catch {
    return '(invalid)'
  }
}

async function main() {
  const env = { ...process.env, ...loadDotEnv() }
  const gqlUrl =
    env.WORDPRESS_GRAPHQL_ENDPOINT?.trim() || env.WORDPRESS_API_URL?.trim()
  const user = env.WORDPRESS_REST_USER
  const appPass = env.WORDPRESS_APPLICATION_PASSWORD

  if (!gqlUrl) {
    console.error('Falta WORDPRESS_API_URL en .env')
    process.exit(1)
  }

  console.log('--- GraphQL (imágenes destacadas, 5 posts) ---')
  const query = `
    query VerifyFeatured {
      posts(first: 5, where: { orderby: { field: MODIFIED, order: DESC } }) {
        nodes {
          slug
          featuredImage {
            node { sourceUrl }
          }
        }
      }
    }
  `
  const gRes = await fetch(gqlUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  })
  const gText = await gRes.text()
  let gJson
  try {
    gJson = JSON.parse(gText)
  } catch {
    console.error('GraphQL respuesta no JSON:', gText.slice(0, 300))
    process.exit(1)
  }
  if (gJson.errors?.length) {
    console.error('GraphQL errors:', gJson.errors.map((e) => e.message).join('; '))
    process.exit(1)
  }
  const nodes = gJson.data?.posts?.nodes || []
  let exactdn = 0
  let wpHost = 0
  let none = 0
  for (const n of nodes) {
    const u = n.featuredImage?.node?.sourceUrl?.trim()
    if (!u) {
      none++
      console.log(`  ${n.slug}: (sin imagen destacada)`)
      continue
    }
    const h = hostOf(u)
    if (h.endsWith('.exactdn.com')) exactdn++
    else if (gqlUrl.includes(h) || h.includes('hstgr') || h.includes('wordpress'))
      wpHost++
    console.log(`  ${n.slug}: ${h}`)
  }
  console.log(
    `  Resumen: exactdn.com=${exactdn}, otro host con imagen=${nodes.length - none - exactdn}, sin imagen=${none}`
  )

  if (!user || !appPass) {
    console.log('\n(Sin WORDPRESS_REST_USER / APPLICATION_PASSWORD: omito comprobación de plugin.)')
    process.exit(0)
  }

  console.log('\n--- REST: plugin EWWW ---')
  const base = restBaseFromGraphql(env.WORDPRESS_API_URL || gqlUrl)
  const pUrl = `${base.replace(/\/$/, '')}/plugins`
  const pRes = await fetch(pUrl, {
    headers: { Authorization: authHeader(user, appPass) },
  })
  const pText = await pRes.text()
  let plugins
  try {
    plugins = JSON.parse(pText)
  } catch {
    console.error(`REST plugins ${pRes.status}:`, pText.slice(0, 400))
    process.exit(1)
  }
  if (!Array.isArray(plugins)) {
    console.error('REST plugins: respuesta inesperada', typeof plugins)
    process.exit(1)
  }
  const ewww = plugins.find(
    (p) =>
      String(p.plugin || '').includes('ewww-image-optimizer') ||
      String(p.name || '')
        .toLowerCase()
        .includes('ewww')
  )
  if (!ewww) {
    console.log('  No encontré ewww-image-optimizer en /wp/v2/plugins (¿usuario sin permisos?)')
  } else {
    console.log(`  ${ewww.name}: status=${ewww.status}, plugin=${ewww.plugin}`)
  }

  console.log('\n--- Ajustes públicos del sitio (URL) ---')
  const setRes = await fetch(`${base.replace(/\/$/, '')}/settings`, {
    headers: { Authorization: authHeader(user, appPass) },
  })
  if (setRes.ok) {
    const s = await setRes.json()
    console.log(`  url: ${s.url || '(no en JSON)'}`)
    console.log(`  home / title: ${s.home || s.title || '—'}`)
  } else {
    console.log(`  settings: HTTP ${setRes.status} (normal si el usuario no puede leer settings)`)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
