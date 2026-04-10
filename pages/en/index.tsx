import { GetStaticProps } from 'next'
import { format, parseISO } from 'date-fns'
import { enUS } from 'date-fns/locale'
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import Container from '../../components/container'
import Layout from '../../components/layout'
import Logo from '../../components/rinconesLogo'
import { DEFAULT_POST_COVER_SRC } from '../../lib/default-post-image'
import { decodeHtmlEntities } from '../../lib/decode-html-entities'
import { EN_GUIDE_SECTION_SLUGS, getEnGuidePosts } from '../../lib/en-guides'
import type { EnGuidePost } from '../../lib/en-guides'
import { cx } from '../../components/utils/all'

type Props = {
  allPosts: EnGuidePost[]
  sections: string[]
  postsBySection: Record<string, EnGuidePost[]>
}

function byDateDesc(a: EnGuidePost, b: EnGuidePost) {
  const da = a.date || ''
  const db = b.date || ''
  if (da === db) return 0
  return da < db ? 1 : -1
}

function sectionLabel(section: string) {
  if (section === 'cdmx-nomad') return 'CDMX Nomad'
  if (section === 'roma-norte') return 'Roma Norte'
  if (section === 'roma-sur') return 'Roma Sur'
  return section.replace(/-/g, ' ')
}

function postHref(post: EnGuidePost) {
  return `/en/${post.section}/${post.slug}`
}

function formatEnDate(isoDate: string | undefined) {
  if (!isoDate) return ''
  try {
    return format(parseISO(isoDate), 'MMMM d, yyyy', { locale: enUS })
  } catch {
    return isoDate
  }
}

function EnGuideCard({
  post,
  variant = 'default',
  preloadImage = false,
  showExcerpt = false,
}: {
  post: EnGuidePost
  variant?: 'featured' | 'secondary' | 'default'
  preloadImage?: boolean
  showExcerpt?: boolean
}) {
  const href = postHref(post)
  const title = decodeHtmlEntities(post.title || '')
  const excerpt = decodeHtmlEntities(post.description || '').slice(0, 220)
  const thumbUrl = post.featuredImage?.sourceUrl?.trim()
  const isFeatured = variant === 'featured'
  const isSecondary = variant === 'secondary'
  const dateLabel = formatEnDate(post.date)
  const section = sectionLabel(post.section)

  return (
    <article className="group relative">
      <div
        className={cx(
          'editorial-card relative rounded-[1.75rem] border border-stone-200/80 bg-white',
          isFeatured ? 'p-3 md:p-4' : 'p-3'
        )}
      >
        <Link
          href={href}
          className="absolute inset-0 z-[1] rounded-[1.75rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          aria-label={`Read guide: ${title}`}
        />
        <div className="relative z-[2] pointer-events-none">
          <div className="relative aspect-video overflow-hidden rounded-[1.15rem] bg-stone-100">
            {!thumbUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- local SVG placeholder
              <img
                src={DEFAULT_POST_COVER_SRC}
                alt=""
                className="h-full w-full object-cover transition duration-500 ease-out group-hover:opacity-[0.98]"
                width={1200}
                height={1200}
                decoding="async"
              />
            ) : (
              <Image
                src={thumbUrl}
                alt={title}
                fill
                priority={preloadImage}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover object-center transition duration-500 ease-out group-hover:opacity-[0.98]"
              />
            )}
          </div>

          <div className={cx('mt-4', isFeatured ? 'md:mt-5' : '')}>
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
              <span>{isFeatured ? 'Featured' : isSecondary ? 'Pick' : 'Guide'}</span>
              <span className="h-px w-8 bg-stone-300" />
            </div>

            <h2
              className={cx(
                'mt-3 font-semibold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-emerald-800',
                isFeatured
                  ? 'text-2xl leading-snug md:text-[1.75rem] md:leading-snug lg:text-[2rem]'
                  : 'text-xl leading-snug'
              )}
            >
              {title}
            </h2>

            {showExcerpt && excerpt ? (
              <p
                className={cx(
                  'mt-3 max-w-2xl text-sm leading-7 text-stone-600 transition-colors group-hover:text-slate-800',
                  isFeatured ? 'md:text-base' : ''
                )}
              >
                {excerpt}
                {post.description && post.description.length > 220 ? '…' : ''}
              </p>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-stone-500">
            <span className="font-medium text-stone-700">{section}</span>
            {dateLabel ? (
              <>
                <span className="text-xs text-stone-300">&bull;</span>
                <time dateTime={post.date}>{dateLabel}</time>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}

export default function EnHomePage({ allPosts, sections, postsBySection }: Props) {
  const sorted = [...allPosts].sort(byDateDesc)
  const featuredPost = sorted[0]
  const secondaryPosts = sorted.slice(1, 3)
  const featuredHref = featuredPost ? postHref(featuredPost) : '/en/'
  const featuredCategory = featuredPost ? sectionLabel(featuredPost.section) : ''
  const featuredDate = formatEnDate(featuredPost?.date)

  return (
    <Layout preview={false}>
      <div className="editorial-home">
        <Head>
          <title>Mexico City Guides for Digital Nomads & Travelers</title>
          <meta
            name="description"
            content="English guides for digital nomads and travelers in Mexico City. Neighborhood insights, remote work spots, and local recommendations."
          />
          <link rel="canonical" href="https://rinconesmexicanos.mx/en/" />
        </Head>
        <Container>
          <section className="hero-shell relative overflow-hidden rounded-[2rem] border border-stone-200/80 px-6 py-8 shadow-[0_24px_90px_rgba(15,23,42,0.08)] md:px-10 md:py-12">
            <div className="hero-orb hero-orb-left" />
            <div className="hero-orb hero-orb-right" />
            <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)] lg:items-center">
              <div className="max-w-3xl">
                <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                  <span className="rounded-full border border-stone-300/80 bg-white/70 px-3 py-1 sm:px-4">
                    English guides
                  </span>
                  <span className="hidden h-px flex-1 bg-stone-300/70 sm:block" />
                </div>

                <div className="mt-5 max-w-[14rem] md:max-w-[16rem]">
                  <Logo variant="wordmark" />
                </div>

                <h1 className="mt-7 max-w-3xl text-3xl font-semibold leading-[1.08] tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
                  Mexico City guides for digital nomads and travelers — clear, practical English.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-7 text-stone-600 md:text-lg">
                  Curated guides to help you work remotely and travel smarter in CDMX, with the same calm layout
                  as our homepage.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={featuredHref}
                    className="inline-flex items-center rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
                  >
                    Read featured
                  </Link>
                  <Link
                    href="#all-guides"
                    className="inline-flex items-center rounded-full border border-stone-300 bg-white/70 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-emerald-700 hover:text-emerald-800"
                  >
                    Browse all guides
                  </Link>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                  <Link
                    href="/"
                    className="rounded-full border border-stone-200/90 bg-white/80 px-3 py-1.5 transition hover:border-emerald-600 hover:text-emerald-800"
                  >
                    ES
                  </Link>
                  <span className="rounded-full border border-slate-900 bg-slate-900 px-3 py-1.5 text-white">EN</span>
                  <span className="rounded-full border border-stone-200/90 bg-white/80 px-3 py-1.5">Remote work</span>
                </div>
              </div>

              {featuredPost ? (
                <div className="editorial-panel hero-featured relative rounded-[1.9rem] border border-stone-200/80 p-6 shadow-sm md:p-8">
                  <Link
                    href={featuredHref}
                    className="relative mb-6 block aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    aria-label={`Read guide: ${featuredPost.title}`}
                  >
                    {featuredPost.featuredImage?.sourceUrl ? (
                      <Image
                        src={featuredPost.featuredImage.sourceUrl}
                        alt={decodeHtmlEntities(featuredPost.title)}
                        fill
                        priority
                        className="object-cover transition duration-700 ease-out hover:scale-[1.02]"
                        sizes="(max-width: 1024px) 100vw, 32rem"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={DEFAULT_POST_COVER_SRC}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        width={1200}
                        height={630}
                        decoding="async"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/50 via-slate-950/10 to-transparent" />
                    <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white/92 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-900">
                        {featuredCategory}
                      </span>
                      {featuredDate ? (
                        <span className="rounded-full bg-slate-900/78 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
                          {featuredDate}
                        </span>
                      ) : null}
                    </div>
                  </Link>

                  <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-700">
                    <span>On the cover</span>
                    <span className="h-px flex-1 bg-emerald-200" />
                  </div>

                  <p className="mt-5 text-2xl font-semibold leading-tight tracking-tight text-slate-900 md:text-3xl">
                    <Link
                      href={featuredHref}
                      className="transition-colors hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      {decodeHtmlEntities(featuredPost.title)}
                    </Link>
                  </p>

                  <p className="mt-4 text-sm leading-7 text-stone-600">
                    Our top pick to start reading right now.
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-stone-200/80 bg-white/70 px-4 py-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">Section</p>
                      <p className="mt-2 text-base font-medium text-slate-900">{featuredCategory}</p>
                    </div>
                    <div className="rounded-2xl border border-stone-200/80 bg-white/70 px-4 py-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">Published</p>
                      <p className="mt-2 text-base font-medium text-slate-900">{featuredDate || 'Recent'}</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Link
                      href={featuredHref}
                      className="inline-flex items-center text-sm font-semibold text-slate-800 transition hover:text-emerald-800"
                    >
                      Read more
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="editorial-panel hero-featured relative flex min-h-[280px] items-center justify-center rounded-[1.9rem] border border-dashed border-stone-300/80 p-8 text-center text-sm font-semibold uppercase tracking-[0.24em] text-stone-500">
                  Guides loading from WordPress at build time
                </div>
              )}
            </div>
          </section>

          <section className="mt-12 grid gap-10 xl:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="space-y-12">
              {featuredPost ? (
                <div className="space-y-6">
                  <div className="flex flex-col gap-3 border-b border-stone-200 pb-5 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">Recent</p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
                        Featured guide
                      </h2>
                    </div>
                    <p className="max-w-xl text-sm leading-7 text-stone-600">
                      The same story as the hero card, in a full-width reading layout.
                    </p>
                  </div>

                  <EnGuideCard post={featuredPost} variant="featured" preloadImage showExcerpt />
                </div>
              ) : null}

              {secondaryPosts.length > 0 ? (
                <div className="grid gap-8 md:grid-cols-2">
                  {secondaryPosts.map((post) => (
                    <EnGuideCard key={`${post.section}/${post.slug}`} post={post} variant="secondary" showExcerpt />
                  ))}
                </div>
              ) : null}

              <div id="all-guides" className="scroll-mt-24 space-y-6">
                <div className="flex flex-col gap-3 border-b border-stone-200 pb-5 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">All guides</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
                      Every English article
                    </h2>
                  </div>
                  <p className="max-w-xl text-sm leading-7 text-stone-600">
                    Newest first — every published English guide (linked for crawlers and readers).
                  </p>
                </div>

                {sorted.length > 0 ? (
                  <ul className="space-y-3 text-sm leading-7 text-slate-800">
                    {sorted.map((post) => {
                      const area = post.section.replace(/-/g, ' ')
                      const d = post.date || ''
                      return (
                        <li key={`${post.section}/${post.slug}`}>
                          <Link
                            href={postHref(post)}
                            className="font-semibold text-emerald-900 underline decoration-emerald-900/25 underline-offset-2 hover:decoration-emerald-900"
                          >
                            {decodeHtmlEntities(post.title)}
                          </Link>
                          <span className="text-stone-600">
                            {' '}
                            · {area}
                            {d ? (
                              <>
                                {' '}
                                · <time dateTime={d}>{d}</time>
                              </>
                            ) : null}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                ) : null}

                {sections.length > 0 ? (
                  <div className="border-t border-stone-200 pt-10">
                    <h2 className="mb-4 text-2xl font-semibold tracking-tight text-slate-900">Browse by area</h2>
                    {sections.map((section) => {
                      const posts = postsBySection[section] || []
                      return (
                        <section key={section} className="mb-8">
                          <h3 className="mb-3 text-lg font-semibold lowercase text-slate-900">
                            <Link href={`/en/${section}/`} className="hover:text-emerald-800">
                              {section.replace(/-/g, ' ')}
                            </Link>
                          </h3>
                          <ul className="list-disc space-y-2 pl-6 marker:text-stone-400">
                            {posts.map((post) => (
                              <li key={post.slug}>
                                <Link
                                  href={postHref(post)}
                                  className="font-medium text-emerald-900 underline decoration-emerald-900/25 underline-offset-2 hover:decoration-emerald-900"
                                >
                                  {decodeHtmlEntities(post.title)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </section>
                      )
                    })}
                  </div>
                ) : null}
              </div>
            </div>

            <aside className="hidden xl:block">
              <div className="sticky top-24 space-y-6">
                <div className="editorial-panel rounded-[1.75rem] border border-stone-200/80 p-6 shadow-sm">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                    Editorial note
                  </span>
                  <p className="mt-4 text-sm leading-7 text-stone-600">
                    This hub uses the same editorial shell as the Spanish homepage — generous spacing, clear hierarchy,
                    and a calmer read — while keeping every guide in English.
                  </p>
                  <p className="mt-4 text-sm leading-7 text-stone-600">
                    Prefer Spanish cenotes and Yucatán?{' '}
                    <Link href="/es/cenotes" className="font-semibold text-emerald-800 underline">
                      Visit the ES section
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </aside>
          </section>
        </Container>
      </div>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const all = await getEnGuidePosts()
  const postsBySection: Record<string, EnGuidePost[]> = {}
  for (const s of EN_GUIDE_SECTION_SLUGS) {
    postsBySection[s] = all.filter((p) => p.section === s)
  }
  const sections = EN_GUIDE_SECTION_SLUGS.filter((s) => postsBySection[s].length > 0)

  return {
    props: {
      allPosts: all,
      sections,
      postsBySection,
    },
  }
}
