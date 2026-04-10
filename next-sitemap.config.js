/** @type {import('next-sitemap').IConfig} */
const { buildSiteUrl } = require('./scripts/build-site-url.cjs')
const siteUrl = buildSiteUrl()

/**
 * Alineado con public/_redirects y canónicas en código:
 * - Cenotes ES: canonical https://rinconesmexicanos.mx/es/cenotes/{region}/{slug}
 * - /cenotes/{region}/... y hubs merida|valladolid hacen 301 → /es/cenotes/...
 * - Muchos /posts/* hacen 301 → /en/... o cadena hacia /es/cenotes/...
 * El sitemap debe listar sobre todo URLs finales 200 = canónica, no duplicados ni 301.
 */
const LEGACY_POSTS_301_EXACT = new Set([
  '/posts/airport-transportation-cdmx',
  '/posts/coffee-shops-remote-work',
  '/posts/cdmx-world-cup-2026-what-to-expect',
  '/posts/uber-vs-didi-cdmx',
  '/posts/canon-sumidero-chiapas',
  '/posts/cenote-sol-y-luna',
])

function normalizePath(path) {
  let p = String(path || '').split('?')[0]
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1)
  return p
}

function shouldExcludePath(path) {
  const p = normalizePath(path)
  if (LEGACY_POSTS_301_EXACT.has(p)) return true

  const parts = p.split('/').filter(Boolean)
  if (parts[0] === 'posts' && parts[1]) {
    const slug = parts[1]
    // Slugs con símbolos/emojis (p. ej. títulos copiados desde WP)
    if (/[^a-zA-Z0-9\-]/.test(slug)) return true
  }

  return false
}

module.exports = {
  siteUrl,
  /** Must match output: 'export' in next.config.js; paths are derived from exported HTML under out/. */
  output: 'export',
  outDir: 'out',
  /** Índice sitemap.xml con sitemap-*.xml + entradas extra (p. ej. news) */
  generateIndexSitemap: true,
  generateRobotsTxt: true,
  /**
   * next-sitemap incluye estos en sitemap.xml (índice) y en robots.txt.
   * news-sitemap.xml lo escribe scripts/generate-news-sitemap.mjs antes de next-sitemap.
   */
  robotsTxtOptions: {
    /**
     * `User-agent: *` + reglas explícitas para crawlers de IA/LLM (OpenAI, Anthropic, Perplexity, etc.).
     * Refuerza la intención ante parsers estrictos; no usamos `Disallow` en contenido público.
     * Tokens oficiales: OpenAI (GPTBot, OAI-SearchBot, ChatGPT-User), Anthropic (ClaudeBot, …), etc.
     */
    policies: [
      { userAgent: '*', allow: '/' },
      { userAgent: 'OAI-SearchBot', allow: '/' },
      { userAgent: 'GPTBot', allow: '/' },
      { userAgent: 'ChatGPT-User', allow: '/' },
      { userAgent: 'ClaudeBot', allow: '/' },
      { userAgent: 'Claude-User', allow: '/' },
      { userAgent: 'Claude-SearchBot', allow: '/' },
      { userAgent: 'Google-Extended', allow: '/' },
      { userAgent: 'PerplexityBot', allow: '/' },
      { userAgent: 'Perplexity-User', allow: '/' },
      { userAgent: 'Applebot-Extended', allow: '/' },
      { userAgent: 'CCBot', allow: '/' },
      { userAgent: 'cohere-ai', allow: '/' },
      { userAgent: 'Amazonbot', allow: '/' },
      { userAgent: 'Bytespider', allow: '/' },
      { userAgent: 'Meta-ExternalAgent', allow: '/' },
    ],
    additionalSitemaps: [`${siteUrl}/news-sitemap.xml`],
    /**
     * next-sitemap siempre añade `Host:` (Yandex). Google lo ignora y muchos auditores lo marcan como aviso.
     */
    transformRobotsTxt: async (_config, text) => {
      const header = [
        '# Rincones Mexicanos — public content may be crawled by search engines and AI/LLM bots.',
        `# Machine-readable overview: ${siteUrl}/llms.txt`,
        '',
      ].join('\n')
      const body = text
        .split('\n')
        .filter((line) => {
          const t = line.trim()
          if (t === '# Host') return false
          if (/^Host:\s*/i.test(line)) return false
          return true
        })
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trimEnd()
      return `${header}\n${body}\n`
    },
  },
  /**
   * Wildcards vía `matcher` (next-sitemap). Cubre artículos bajo /cenotes/ que redirigen a /es/cenotes/.
   */
  exclude: [
    '/cenotes/merida',
    '/cenotes/merida/*',
    '/cenotes/valladolid',
    '/cenotes/valladolid/*',
    '/cenotes/yucatan',
    '/cenotes/tulum',
    '/cenotes/tulum/*',
    '/cenotes/yucatan/*',
    '/posts/cenote-*',
    '/posts/centote-*',
    /** Misma pieza bajo /es/cenotes/{merida|valladolid}/guia-cenotes-* (canónica). */
    '/posts/guia-cenotes-*',
    '/posts/caverna-maya',
    '/posts/caverna-maya/',
  ],
  transform: async (config, path) => {
    if (shouldExcludePath(path)) return null
    return {
      loc: path,
      changefreq: config.changefreq,
      priority: config.priority,
      lastmod: config.autoLastmod ? new Date().toISOString() : undefined,
      alternateRefs: config.alternateRefs ?? [],
    }
  },
}
