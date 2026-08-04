/**
 * Noticias locales (local-first) — la máquina de noticias publica aquí.
 *
 * Lee content/news/*.md (cuerpo en markdown, renderizado con `marked`) y
 * content/news/manifest.json (metadatos: título, fecha, fuente, tag).
 * Independiente de WordPress: el build funciona aunque el WP esté caído.
 *
 * SOLO SE USA DESDE getStaticProps/getStaticPaths (server): las páginas lo
 * importan con `await import()` dinámico para que Turbopack no bundlee
 * fs/path en cliente. Las etiquetas viven en ./news-tags (cliente seguro).
 */
import { marked } from 'marked'
import type { NewsTag } from './news-tags'
export type { NewsTag } from './news-tags'
export { NEWS_TAGS, NEWS_TAG_LABEL } from './news-tags'

export type NewsPost = {
  slug: string
  title: string
  date: string // YYYY-MM-DD
  description: string
  /** URL y nombre de la fuente original (regla de oro: noticia real con fuente). */
  sourceUrl: string
  sourceName: string
  tag: NewsTag
  /** HTML del cuerpo (markdown renderizado con marked). */
  contentHtml: string
  /** Hero generado (public/images/news/<slug>.jpg) — ilustración IA, no foto. */
  featuredImage?: string
  /** true si la imagen es una ilustración generada (transparencia editorial). */
  imageIsAi: boolean
}

function newsDir(): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const path = require('path') as typeof import('path')
  return path.join(process.cwd(), 'content', 'news')
}

function loadManifest(): Record<string, Partial<NewsPost>> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('fs') as typeof import('fs')
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require('path') as typeof import('path')
    const p = path.join(newsDir(), 'manifest.json')
    return JSON.parse(fs.readFileSync(p, 'utf8')) as Record<string, Partial<NewsPost>>
  } catch {
    return {}
  }
}

export function getNewsPosts(): NewsPost[] {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fs = require('fs') as typeof import('fs')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const path = require('path') as typeof import('path')
  const manifest = loadManifest()
  const posts: NewsPost[] = []

  let files: string[]
  try {
    files = fs.readdirSync(newsDir()).filter((f) => f.endsWith('.md'))
  } catch {
    return []
  }

  for (const file of files) {
    const slug = file.replace(/\.md$/, '')
    const meta = manifest[slug]
    if (!meta?.title) continue
    try {
      const md = fs.readFileSync(path.join(newsDir(), file), 'utf8')
      const heroPath = path.join(process.cwd(), 'public', 'images', 'news', `${slug}.jpg`)
      const hasHero = fs.existsSync(heroPath)
      posts.push({
        slug,
        title: meta.title,
        date: meta.date || '',
        description: meta.description || meta.title,
        sourceUrl: meta.sourceUrl || '',
        sourceName: meta.sourceName || '',
        tag: (meta.tag as NewsTag) || 'destinos',
        contentHtml: marked.parse(md, { async: false }) as string,
        featuredImage: hasHero ? `/images/news/${slug}.jpg` : undefined,
        imageIsAi: hasHero,
      })
    } catch {
      // archivo roto: se omite, no tumba el build
    }
  }

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function getNewsPost(slug: string): NewsPost | undefined {
  return getNewsPosts().find((p) => p.slug === slug)
}
