#!/usr/bin/env node
/**
 * WordPress: ensure a "Daniel" user exists and set post author to Daniel for every
 * post whose author is NOT Ana (Analí). That includes admin, old accounts, or any
 * other WP user — only posts already credited to Ana are left unchanged.
 *
 * Uses the same REST credentials as publish-en-guide.mjs. Requires an Administrator
 * (or equivalent) application password so users can be listed with context=edit and
 * created if needed.
 *
 * .env (local):
 *   WORDPRESS_REST_USER=admin_or_editor
 *   WORDPRESS_APPLICATION_PASSWORD=xxxx xxxx xxxx
 *
 * WordPress base (pick one):
 *   WORDPRESS_API_URL=https://tu-sitio/graphql/  (same as Next build; REST base derived from origin)
 *   WORDPRESS_REST_BASE=https://tu-sitio/wp-json/wp/v2
 *   WORDPRESS_SITE_URL=https://tu-sitio
 *
 * Loads .env then .env.local from the repo root (.env.local overrides). Same filenames as Next.js.
 *
 * Optional overrides:
 *   WP_ANA_EMAIL=ana@rinconesmexicanos.mx
 *   WP_ANA_SLUG=ana-perez-lopez
 *   WP_ANA_USER_ID=3
 *   WP_DANIEL_EMAIL=tu@email.com
 *   WP_DANIEL_SLUG=contadu-neuron
 *   WP_DANIEL_USER_ID=5   ← prefer this for --apply (avoids wrong user on shared email)
 *   WP_DANIEL_USERNAME=daniel   (solo al crear usuario con --create-daniel)
 *   WP_DANIEL_TRUST_EMAIL=1     (solo si --apply y Daniel se resolvió solo por email; peligroso)
 *
 * Recover from wrong bulk author: set WP_DANIEL_USER_ID to the correct account, verify
 * WP_ANA_USER_ID, then run --apply again (non-Ana posts move to the new target).
 *
 * Usage:
 *   node scripts/wp-reassign-post-authors.mjs --dry-run
 *   node scripts/wp-reassign-post-authors.mjs --apply
 *   node scripts/wp-reassign-post-authors.mjs --apply --create-daniel
 *
 * --create-daniel  If Daniel is missing, POST /users (role: author). Prints a one-time password.
 */

import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

/** Bump when Ana-resolution / env behaviour changes (helps debug “old” terminal output). */
const SCRIPT_REVISION = '2026-03-25d'

/**
 * How we picked the "Daniel" user. Email-only matching is unsafe when a shared inbox
 * or wrong WP profile uses the same email as another author (e.g. Pedro Angel).
 */
const DANIEL_RESOLVE = {
  USER_ID: 'WP_DANIEL_USER_ID',
  SLUG: 'WP_DANIEL_SLUG',
  EMAIL: 'email',
  CREATED: 'created',
}

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const out = {}
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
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

/** process.env, then .env, then .env.local (later wins). */
function loadProjectEnv() {
  const envPath = path.join(root, '.env')
  const localPath = path.join(root, '.env.local')
  return {
    ...process.env,
    ...parseEnvFile(envPath),
    ...parseEnvFile(localPath),
  }
}

function restBaseFromGraphql(graphqlUrl) {
  const u = new URL(graphqlUrl)
  return `${u.origin}/wp-json/wp/v2`
}

/** Resolve WP REST v2 base: explicit REST_BASE, or SITE_URL, or GraphQL URL origin. */
function resolveRestBase(env) {
  const raw = env.WORDPRESS_REST_BASE?.trim()
  if (raw) {
    const noTrail = raw.replace(/\/+$/, '')
    if (/\/wp-json\/wp\/v2$/i.test(noTrail)) return noTrail
    try {
      return `${new URL(noTrail).origin}/wp-json/wp/v2`
    } catch {
      console.error(`Invalid WORDPRESS_REST_BASE: ${raw}`)
      return null
    }
  }
  const site = env.WORDPRESS_SITE_URL?.trim()
  if (site) {
    try {
      const u = new URL(site.endsWith('/') ? site : `${site}/`)
      return `${u.origin}/wp-json/wp/v2`
    } catch {
      console.error(`Invalid WORDPRESS_SITE_URL: ${site}`)
      return null
    }
  }
  const graphql = env.WORDPRESS_API_URL?.trim()
  if (graphql) {
    try {
      return restBaseFromGraphql(graphql)
    } catch {
      console.error(`Invalid WORDPRESS_API_URL: ${graphql}`)
      return null
    }
  }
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

async function fetchAllPages(env, buildUrl) {
  const out = []
  let page = 1
  for (;;) {
    const url = buildUrl(page)
    const chunk = await restJson(env, 'GET', url)
    if (!Array.isArray(chunk) || chunk.length === 0) break
    out.push(...chunk)
    if (chunk.length < 100) break
    page += 1
  }
  return out
}

function normEmail(s) {
  return String(s || '').trim().toLowerCase()
}

function findUserByEmail(users, email) {
  const want = normEmail(email)
  if (!want) return null
  return users.find((u) => normEmail(u.email) === want) || null
}

function foldLatin(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
}

function describeUser(u) {
  const email = u.email ? u.email : '(sin email en respuesta; usa WP_ANA_USER_ID)'
  return `  id=${u.id}  slug=${u.slug || '?'}  name=${u.name || '?'}  email=${email}`
}

function printUserDirectory(users) {
  console.error('\nUsuarios en WordPress (elige WP_ANA_USER_ID, WP_ANA_EMAIL o WP_ANA_SLUG):')
  for (const u of users) {
    console.error(describeUser(u))
  }
  console.error('')
}

/**
 * Resolves Ana's numeric user id or exits with a helpful list.
 */
function resolveAnaOrExit(users, env) {
  const anaEmail = env.WP_ANA_EMAIL || 'ana@rinconesmexicanos.mx'
  const anaSlugOpt = (env.WP_ANA_SLUG || '').trim().toLowerCase()

  const fromEnvId = env.WP_ANA_USER_ID ? Number(env.WP_ANA_USER_ID) : NaN
  if (Number.isFinite(fromEnvId)) {
    const u = users.find((x) => Number(x.id) === fromEnvId)
    if (!u) {
      console.error(`WP_ANA_USER_ID=${fromEnvId} no aparece en la lista de usuarios.`)
      printUserDirectory(users)
      process.exit(1)
    }
    console.log(`Ana: id=${u.id} name=${u.name} (WP_ANA_USER_ID)`)
    return u.id
  }

  if (anaSlugOpt) {
    const u = users.find((x) => (x.slug || '').toLowerCase() === anaSlugOpt)
    if (u) {
      console.log(`Ana: id=${u.id} name=${u.name} slug=${u.slug} (WP_ANA_SLUG)`)
      return u.id
    }
    console.error(`Ningún usuario tiene slug "${anaSlugOpt}".`)
    printUserDirectory(users)
    process.exit(1)
  }

  const byEmail = findUserByEmail(users, anaEmail)
  if (byEmail) {
    console.log(`Ana: id=${byEmail.id} name=${byEmail.name} email=${byEmail.email || anaEmail}`)
    return byEmail.id
  }

  const heur = users.filter((u) => {
    const name = foldLatin(u.name)
    const slug = foldLatin(u.slug)
    if (name.includes('anali') || name.trim() === 'ana') return true
    if (slug === 'anali' || slug === 'ana') return true
    if (slug.startsWith('ana_') || slug.startsWith('anali')) return true
    if (/^ana([^a-z0-9]|$)/.test(slug) || /^anali([^a-z0-9]|$)/.test(slug)) return true
    return false
  })
  if (heur.length === 1) {
    const u = heur[0]
    console.log(
      `Ana (coincidencia por nombre/slug): id=${u.id} name=${u.name} slug=${u.slug}. ` +
        `Opcional: añade WP_ANA_USER_ID=${u.id} en .env para fijarlo.`
    )
    return u.id
  }
  if (heur.length > 1) {
    console.error(
      'Hay varias cuentas que podrían ser Ana. Define una en .env:\n' +
        '  WP_ANA_USER_ID=<número>\n' +
        '  o WP_ANA_SLUG=<slug>\n' +
        '  o WP_ANA_EMAIL=<email real en WordPress>\n\n' +
        'Candidatos:'
    )
    for (const u of heur) console.error(describeUser(u))
    printUserDirectory(users)
    process.exit(1)
  }

  console.error(
    `No se encontró Ana con el email por defecto "${anaEmail}". ` +
      'Usa WP_ANA_EMAIL, WP_ANA_SLUG o WP_ANA_USER_ID en .env.\n'
  )
  printUserDirectory(users)
  process.exit(1)
}

function randomPassword() {
  return crypto.randomBytes(24).toString('base64url') + 'Aa1!'
}

async function main() {
  const args = new Set(process.argv.slice(2))
  const dryRun = args.has('--dry-run')
  const apply = args.has('--apply')
  const createDaniel = args.has('--create-daniel')

  if (apply && dryRun) {
    console.error('Use only one of --apply or --dry-run')
    process.exit(1)
  }
  if (!apply && !dryRun) {
    console.error('Usage:')
    console.error('  node scripts/wp-reassign-post-authors.mjs --dry-run')
    console.error('  node scripts/wp-reassign-post-authors.mjs --apply [--create-daniel]')
    process.exit(1)
  }

  const env = loadProjectEnv()
  const userOk = String(env.WORDPRESS_REST_USER || '').trim().length > 0
  const passOk = String(env.WORDPRESS_APPLICATION_PASSWORD || '').trim().length > 0
  if (!userOk || !passOk) {
    const envPath = path.join(root, '.env')
    const localPath = path.join(root, '.env.local')
    console.error('WORDPRESS_REST_USER and WORDPRESS_APPLICATION_PASSWORD are required.')
    console.error(`Project root: ${root}`)
    console.error(`  .env         ${fs.existsSync(envPath) ? 'found' : 'missing'} → ${envPath}`)
    console.error(`  .env.local   ${fs.existsSync(localPath) ? 'found' : 'missing'} → ${localPath}`)
    console.error(`  WORDPRESS_REST_USER set: ${userOk}`)
    console.error(`  WORDPRESS_APPLICATION_PASSWORD set: ${passOk}`)
    console.error('')
    console.error('Add both variables to .env or .env.local (do not commit). Example:')
    console.error('  WORDPRESS_REST_USER=your_wp_login_username')
    console.error('  WORDPRESS_APPLICATION_PASSWORD="xxxx xxxx xxxx xxxx xxxx xxxx"')
    console.error('Use an Application Password from WP: Usuarios → Perfil → Contraseñas de aplicación.')
    process.exit(1)
  }

  const base = resolveRestBase(env)
  if (!base) {
    const dotenvPath = path.join(root, '.env')
    const hasEnv = fs.existsSync(dotenvPath)
    console.error('No WordPress URL configured for REST.')
    if (!hasEnv) {
      console.error(`Create ${dotenvPath} (copy from .env.example) and add one of:`)
    } else {
      console.error(`In ${dotenvPath}, set one of:`)
    }
    console.error('  WORDPRESS_API_URL=https://your-wordpress.tld/graphql')
    console.error('  WORDPRESS_REST_BASE=https://your-wordpress.tld/wp-json/wp/v2')
    console.error('  WORDPRESS_SITE_URL=https://your-wordpress.tld')
    process.exit(1)
  }
  console.log(
    `[wp-reassign-post-authors ${SCRIPT_REVISION}] ` +
      (dryRun ? '[dry-run] No writes.' : '[apply] Will update WordPress.')
  )

  const users = await fetchAllPages(env, (page) => {
    const u = new URL(`${base}/users`)
    u.searchParams.set('context', 'edit')
    u.searchParams.set('per_page', '100')
    u.searchParams.set('page', String(page))
    return u.toString()
  })

  const anaId = resolveAnaOrExit(users, env)

  const danielEmail = env.WP_DANIEL_EMAIL || 'daniel@rinconesmexicanos.mx'
  const danielSlugOpt = (env.WP_DANIEL_SLUG || '').trim().toLowerCase()
  let danielId = env.WP_DANIEL_USER_ID ? Number(env.WP_DANIEL_USER_ID) : NaN
  if (!Number.isFinite(danielId)) danielId = null

  /** @type {string | null} */
  let danielResolveMethod = null

  if (danielId != null) {
    const u = users.find((x) => Number(x.id) === danielId)
    if (!u) {
      console.error(`WP_DANIEL_USER_ID=${danielId} no está en la lista de usuarios.`)
      printUserDirectory(users)
      process.exit(1)
    }
    danielResolveMethod = DANIEL_RESOLVE.USER_ID
    console.log(`Daniel: id=${u.id} name=${u.name} slug=${u.slug || '?'} (WP_DANIEL_USER_ID)`)
  } else if (danielSlugOpt) {
    const u = users.find((x) => (x.slug || '').toLowerCase() === danielSlugOpt)
    if (!u) {
      console.error(`Ningún usuario con slug "${danielSlugOpt}".`)
      printUserDirectory(users)
      process.exit(1)
    }
    danielId = u.id
    danielResolveMethod = DANIEL_RESOLVE.SLUG
    console.log(`Daniel: id=${u.id} name=${u.name} slug=${u.slug} (WP_DANIEL_SLUG)`)
  } else {
    const existingDaniel = findUserByEmail(users, danielEmail)
    if (existingDaniel) {
      danielId = existingDaniel.id
      danielResolveMethod = DANIEL_RESOLVE.EMAIL
      console.log(
        `Daniel: id=${danielId} name=${existingDaniel.name} email=${existingDaniel.email || danielEmail} (matched by email only)`
      )
    }
  }

  if (danielId == null || !Number.isFinite(danielId)) {
    if (!apply) {
      console.error(
        `[dry-run] No se encontró Daniel (email buscado: ${danielEmail}). ` +
          'Pon WP_DANIEL_USER_ID o WP_DANIEL_SLUG en .env, o ejecuta con --apply --create-daniel.'
      )
      process.exit(1)
    }
    if (!createDaniel) {
      console.error(
        `Daniel no encontrado. Usa WP_DANIEL_USER_ID / WP_DANIEL_SLUG en .env, o --apply --create-daniel.`
      )
      process.exit(1)
    }
    const danielUsername =
      env.WP_DANIEL_USERNAME ||
      normEmail(danielEmail).split('@')[0].replace(/[^a-z0-9._-]/gi, '') ||
      'daniel'
    const password = randomPassword()
    const created = await restJson(env, 'POST', `${base}/users`, {
      username: danielUsername,
      email: danielEmail,
      password,
      name: 'Daniel Angel Fidel',
      roles: ['author'],
    })
    danielId = created.id
    danielResolveMethod = DANIEL_RESOLVE.CREATED
    console.log(
      `Created Daniel: id=${danielId} username=${danielUsername}\n` +
        `SAVE THIS PASSWORD (shown once): ${password}\n` +
        `Tell Daniel to log in and change it under Perfil.`
    )
  }

  if (anaId === danielId) {
    console.error('Ana and Daniel resolved to the same user id. Abort.')
    process.exit(1)
  }

  const trustEmail =
    env.WP_DANIEL_TRUST_EMAIL === '1' ||
    env.WP_DANIEL_TRUST_EMAIL === 'true' ||
    env.WP_DANIEL_TRUST_EMAIL === 'yes'

  if (apply && danielResolveMethod === DANIEL_RESOLVE.EMAIL && !trustEmail) {
    const u = users.find((x) => Number(x.id) === Number(danielId))
    console.error('')
    console.error('Refusing --apply: Daniel was chosen only by email match.')
    console.error(
      'If that WP user is wrong (e.g. Pedro Angel on a shared daniel@… inbox), every non-Ana post was/would be assigned to them.'
    )
    console.error(`Current match: id=${danielId} name="${u?.name}" slug=${u?.slug || '?'}`)
    console.error('')
    console.error('Fix: set in .env (or .env.local) one of:')
    console.error('  WP_DANIEL_USER_ID=<numeric id from Usuarios in wp-admin>')
    console.error('  WP_DANIEL_SLUG=<author slug>')
    console.error('Then run --apply again to move posts from the wrong user to the right one.')
    console.error('')
    console.error('Only if you are sure the email match is correct:')
    console.error('  WP_DANIEL_TRUST_EMAIL=1')
    console.error('')
    process.exit(1)
  }

  if (danielResolveMethod === DANIEL_RESOLVE.EMAIL && trustEmail && apply) {
    console.log('[warn] WP_DANIEL_TRUST_EMAIL set: applying author updates from email-only Daniel resolution.')
  }

  const posts = await fetchAllPages(env, (page) => {
    const u = new URL(`${base}/posts`)
    u.searchParams.set('per_page', '100')
    u.searchParams.set('page', String(page))
    u.searchParams.set('status', 'any')
    return u.toString()
  })

  const toReassign = posts.filter((p) => Number(p.author) !== anaId)
  const alreadyAna = posts.length - toReassign.length

  console.log(
    `Posts total: ${posts.length} | already Ana (unchanged): ${alreadyAna} | to assign Daniel: ${toReassign.length}`
  )

  if (toReassign.length === 0) {
    console.log('Nothing to do.')
    process.exit(0)
  }

  if (dryRun) {
    for (const p of toReassign.slice(0, 30)) {
      console.log(`  would set author → ${danielId}: [${p.id}] ${p.slug} (was author ${p.author})`)
    }
    if (toReassign.length > 30) {
      console.log(`  ... and ${toReassign.length - 30} more`)
    }
    process.exit(0)
  }

  let ok = 0
  let fail = 0
  for (const p of toReassign) {
    try {
      await restJson(env, 'POST', `${base}/posts/${p.id}`, { author: danielId })
      ok += 1
      console.log(`OK [${p.id}] ${p.slug}`)
    } catch (e) {
      fail += 1
      console.error(`FAIL [${p.id}] ${p.slug}: ${e.message}`)
    }
  }
  console.log(`Done. Updated: ${ok}  Failed: ${fail}`)
  if (fail) process.exit(1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
