import { format, parseISO } from 'date-fns'
import { enUS } from 'date-fns/locale'
import Image from 'next/image'
import Link from 'next/link'
import { DEFAULT_POST_COVER_SRC } from '../lib/default-post-image'
import { decodeHtmlEntities } from '../lib/decode-html-entities'
import type { EnGuidePost } from '../lib/en-guides-wp'
import { cx } from './utils/all'

function formatEnDate(isoDate: string | undefined) {
  if (!isoDate) return ''
  try {
    return format(parseISO(isoDate), 'MMMM d, yyyy', { locale: enUS })
  } catch {
    return isoDate
  }
}

function sectionLabel(section: string) {
  if (section === 'cdmx-nomad') return 'CDMX Nomad'
  if (section === 'roma-norte') return 'Roma Norte'
  if (section === 'roma-sur') return 'Roma Sur'
  return section.replace(/-/g, ' ')
}

/**
 * Automated “related guides” for English hub articles (build-time list from WP).
 */
export default function RelatedEnGuides({ posts }: { posts: EnGuidePost[] }) {
  if (!posts.length) return null

  return (
    <section
      className="mt-12 border-t border-stone-200 pt-10"
      aria-labelledby="related-en-guides-heading"
    >
      <h2
        id="related-en-guides-heading"
        className="text-xl font-semibold tracking-tight text-slate-900 md:text-2xl"
      >
        Related guides
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-stone-600">
        More from our English hub — same area first, then other CDMX guides, by date.
      </p>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {posts.map((post) => {
          const href = `/en/${post.section}/${post.slug}`
          const title = decodeHtmlEntities(post.title || '')
          const thumbUrl = post.featuredImage?.sourceUrl?.trim()
          const dateLabel = formatEnDate(post.date)
          const section = sectionLabel(post.section)
          return (
            <article key={post.slug} className="group relative">
              <div className="editorial-card relative rounded-[1.75rem] border border-stone-200/80 bg-white p-3">
                <Link
                  href={href}
                  className="absolute inset-0 z-[1] rounded-[1.75rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  aria-label={`Read guide: ${title}`}
                />
                <div className="relative z-[2] pointer-events-none">
                  <div className="relative aspect-video overflow-hidden rounded-[1.15rem] bg-stone-100">
                    {!thumbUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- SVG placeholder
                      <img
                        src={DEFAULT_POST_COVER_SRC}
                        alt=""
                        className="h-full w-full object-cover"
                        width={1200}
                        height={1200}
                        decoding="async"
                      />
                    ) : (
                      <Image
                        src={thumbUrl}
                        alt={title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover object-center transition duration-500 ease-out group-hover:opacity-[0.98]"
                      />
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-stone-500">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                      Guide
                    </span>
                    <span className="text-xs text-stone-300">&bull;</span>
                    <span className="font-medium text-stone-700">{section}</span>
                    {dateLabel ? (
                      <>
                        <span className="text-xs text-stone-300">&bull;</span>
                        <time className="text-sm text-stone-500">{dateLabel}</time>
                      </>
                    ) : null}
                  </div>
                  <h3
                    className={cx(
                      'mt-2 text-lg font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-800'
                    )}
                  >
                    {title}
                  </h3>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
