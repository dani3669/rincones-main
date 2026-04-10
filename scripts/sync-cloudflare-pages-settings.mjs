#!/usr/bin/env node
/**
 * Sync Cloudflare Pages build settings (and optional env vars) via the official API.
 *
 * Requires:
 *   - CLOUDFLARE_API_TOKEN (Account → API Tokens → Edit Cloudflare Workers, or custom with Pages Write)
 *   - CLOUDFLARE_ACCOUNT_ID
 *   - CF_PAGES_PROJECT_NAME (exact Pages project name as shown in the dashboard)
 *
 * Optional (for env vars on Production + Preview):
 *   - WORDPRESS_API_URL
 *   - SITE_URL (e.g. https://rinconesmexicanos.mx)
 *
 * Usage:
 *   node scripts/sync-cloudflare-pages-settings.mjs
 *   node scripts/sync-cloudflare-pages-settings.mjs --from-dotenv
 *   node scripts/sync-cloudflare-pages-settings.mjs --build-only
 *   node scripts/sync-cloudflare-pages-settings.mjs --dry-run
 */

import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const args = new Set(process.argv.slice(2))
const fromDotenv = args.has('--from-dotenv')
const buildOnly = args.has('--build-only')
const dryRun = args.has('--dry-run')

function loadDotEnv(filePath) {
  if (!existsSync(filePath)) return
  const text = readFileSync(filePath, 'utf8')
  for (const line of text.split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const eq = t.indexOf('=')
    if (eq === -1) continue
    const key = t.slice(0, eq).trim()
    let val = t.slice(eq + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = val
  }
}

if (fromDotenv) {
  loadDotEnv(resolve(process.cwd(), '.env'))
  loadDotEnv(resolve(process.cwd(), '.env.local'))
}

const token = process.env.CLOUDFLARE_API_TOKEN
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
const projectName = process.env.CF_PAGES_PROJECT_NAME

async function cf(path, { method = 'GET', body } = {}) {
  const url = `https://api.cloudflare.com/client/v4${path}`
  const init = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  }
  if (body !== undefined) init.body = JSON.stringify(body)
  const res = await fetch(url, init)
  const json = await res.json()
  if (!json.success) {
    const msg = json.errors?.map((e) => e.message).join('; ') || res.statusText
    throw new Error(`Cloudflare API ${method} ${path}: ${msg}`)
  }
  return json
}

function mergeEnvVars(existing, additions) {
  const out = structuredClone(existing && typeof existing === 'object' ? existing : {})
  for (const [k, v] of Object.entries(additions)) {
    if (v == null || String(v).trim() === '') continue
    out[k] = { type: 'plain_text', value: String(v) }
  }
  return out
}

function redactForLog(obj) {
  const s = JSON.stringify(obj, null, 2)
  return s.replace(/"value":\s*"[^"]*"/g, '"value": "[redacted]"')
}

async function listProjects() {
  const json = await cf(`/accounts/${accountId}/pages/projects`)
  return json.result || []
}

async function main() {
  if (!token) {
    console.error(
      'Missing CLOUDFLARE_API_TOKEN. Create a token with Pages → Edit (or Workers) and export it in your shell.'
    )
    process.exit(1)
  }
  if (!accountId) {
    console.error('Missing CLOUDFLARE_ACCOUNT_ID (Cloudflare dashboard → any zone → right column).')
    process.exit(1)
  }

  let name = projectName
  if (!name) {
    console.error('Missing CF_PAGES_PROJECT_NAME. Available Pages projects on this account:\n')
    try {
      const projects = await listProjects()
      for (const p of projects) {
        console.error(`  - ${p.name}`)
      }
    } catch (e) {
      console.error('  (could not list projects:', e.message, ')')
    }
    console.error('\nSet CF_PAGES_PROJECT_NAME to one of the names above and run again.')
    process.exit(1)
  }

  const getJson = await cf(`/accounts/${accountId}/pages/projects/${encodeURIComponent(name)}`)
  const project = getJson.result

  const wp = process.env.WORDPRESS_API_URL
  const site = process.env.SITE_URL || 'https://rinconesmexicanos.mx'

  const buildConfig = {
    ...(project.build_config && typeof project.build_config === 'object'
      ? project.build_config
      : {}),
    build_command: 'npm run build',
    destination_dir: 'out',
  }
  if (buildConfig.root_dir == null) buildConfig.root_dir = ''

  const additions = {}
  if (!buildOnly) {
    if (wp) additions.WORDPRESS_API_URL = wp
    additions.SITE_URL = site
  }

  const prod = {
    ...(project.deployment_configs?.production &&
    typeof project.deployment_configs.production === 'object'
      ? project.deployment_configs.production
      : {}),
  }
  const preview = {
    ...(project.deployment_configs?.preview &&
    typeof project.deployment_configs.preview === 'object'
      ? project.deployment_configs.preview
      : {}),
  }

  if (!buildOnly && Object.keys(additions).length > 0) {
    prod.env_vars = mergeEnvVars(prod.env_vars, additions)
    preview.env_vars = mergeEnvVars(preview.env_vars, additions)
  }

  const patchBody = buildOnly
    ? { build_config: buildConfig }
    : {
        build_config: buildConfig,
        deployment_configs: {
          production: prod,
          preview,
        },
      }

  if (dryRun) {
    console.log('Dry run — would PATCH with:\n', redactForLog(patchBody))
    return
  }

  await cf(`/accounts/${accountId}/pages/projects/${encodeURIComponent(name)}`, {
    method: 'PATCH',
    body: patchBody,
  })

  console.log(`Updated Cloudflare Pages project "${name}":`)
  console.log(`  build_command: ${buildConfig.build_command}`)
  console.log(`  destination_dir: ${buildConfig.destination_dir}`)
  if (buildOnly) {
    console.log('  (--build-only: env vars not sent)')
  } else {
    console.log(`  env (production + preview): ${Object.keys(additions).join(', ')}`)
  }
  console.log('\nTrigger a new deploy (push to production branch or Retry deployment) to use the new settings.')
}

main().catch((e) => {
  console.error(e.message || e)
  process.exit(1)
})
