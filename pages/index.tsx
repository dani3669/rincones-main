import { GetStaticProps } from 'next'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { OrganizationJsonLd } from 'next-seo'
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import Container from '../components/container'
import Layout from '../components/layout'
import PostList from '../components/postList'
import Logo from '../components/rinconesLogo'
import { categories as rootCategories, getAllPostsForHome } from '../lib/api'
import { buildPostHref, isEnglishGuidePost } from '../lib/post-paths'

function getFeaturedCategoryLabel(post) {
  const edges = post?.node?.categories?.edges || []
  const candidate = edges.find((edge) => {
    const name = String(edge?.node?.name || '').toLowerCase()
    return name && !rootCategories.includes(name)
  })

  return candidate?.node?.name || edges[0]?.node?.name || 'Portada'
}

export default function Index({ allPosts: { edges }, preview }) {
  const featuredPost = edges[0]
  const secondaryPosts = edges.slice(1, 3)
  const morePosts = edges.slice(3)
  const featuredHref = featuredPost ? buildPostHref(featuredPost) : '/es/cenotes'
  const featuredCategory = getFeaturedCategoryLabel(featuredPost)
  const featuredDate = featuredPost?.node?.date
    ? format(parseISO(featuredPost.node.date), 'LLLL d, yyyy', { locale: es })
    : ''

  return (
    <Layout preview={preview}>
      <div id="ezoic-accreditation-container" className="editorial-home">
        <OrganizationJsonLd
          type="Organization"
          logo="https://imagedelivery.net/4G76UmxSRqrKEr5gc2Ed_w/deee4fbe-cfa7-49d8-d0f7-ede86d4bd700/mobile"
          legalName="Rincones Mexicanos Inc."
          name="Rincones Mexicanos"
          url={'https://rinconesmexicanos.mx/'}
        />
        <Head>
          <meta property="og:description" content="¡Ven a explorar la rica cultura y naturaleza  de México con nosotros! ¡Únete a este viaje de aprendizaje y descubrimiento!" />
          <meta property="og:type" content="website" />
          <meta
            name="description"
            content={`El lugar donde redescubrir México  playas, islas, cenotes, lagunas...🇲🇽🦅,`}
          />
          <title>Rincones Mexicanos | Aquí encontrarás los rincones más turísticos, no tan turísticos y secretos de México. </title>
        </Head>
        <Container>
          <section className="hero-shell relative overflow-hidden rounded-[2rem] border border-stone-200/80 px-6 py-8 shadow-[0_24px_90px_rgba(15,23,42,0.08)] md:px-10 md:py-12">
            <div className="hero-orb hero-orb-left"></div>
            <div className="hero-orb hero-orb-right"></div>
            <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)] lg:items-center">
              <div className="max-w-3xl">
                <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                  <span className="rounded-full border border-stone-300/80 bg-white/70 px-3 py-1 sm:px-4">
                    Viajes por México
                  </span>
                  <span className="hidden h-px flex-1 bg-stone-300/70 sm:block"></span>
                </div>

                <div className="mt-5 max-w-[14rem] md:max-w-[16rem]">
                  <Logo variant="wordmark" />
                </div>

                <h1 className="mt-7 max-w-3xl text-3xl font-semibold leading-[1.08] tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
                  Cenotes, playas y rincones de México — en guías claras y al grano.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-7 text-stone-600 md:text-lg">
                  Consejos prácticos y lectura tranquila, sin relleno.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={featuredHref}
                    className="inline-flex items-center rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
                  >
                    Leer destacado
                  </Link>
                  <Link
                    href="/es/cenotes"
                    className="inline-flex items-center rounded-full border border-stone-300 bg-white/70 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-emerald-700 hover:text-emerald-800"
                  >
                    Ver archivo
                  </Link>
                </div>

                <div className="mt-7 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                  <span className="rounded-full border border-stone-200/90 bg-white/80 px-3 py-1.5">ES / EN</span>
                  <span className="rounded-full border border-stone-200/90 bg-white/80 px-3 py-1.5">Mirada local</span>
                </div>
              </div>

              {featuredPost?.node?.title && (
                <div className="editorial-panel hero-featured relative rounded-[1.9rem] border border-stone-200/80 p-6 shadow-sm md:p-8">
                  <Link
                    href={featuredHref}
                    className="relative mb-6 block overflow-hidden rounded-[1.5rem] bg-stone-100 aspect-[4/3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    aria-label={
                      featuredPost.node.title ? `Ver artículo: ${featuredPost.node.title}` : 'Ver artículo destacado'
                    }
                  >
                    {featuredPost.node.featuredImage?.node?.sourceUrl ? (
                      <Image
                        src={featuredPost.node.featuredImage.node.sourceUrl}
                        alt={featuredPost.node.title}
                        fill
                        priority
                        className="object-cover transition duration-700 ease-out hover:scale-[1.02]"
                        sizes="(max-width: 1024px) 100vw, 32rem"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200 text-sm font-semibold uppercase tracking-[0.24em] text-stone-500">
                        Edicion destacada
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/50 via-slate-950/10 to-transparent" />
                    <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white/92 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-900">
                        {featuredCategory}
                      </span>
                      {featuredDate && (
                        <span className="rounded-full bg-slate-900/78 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
                          {featuredDate}
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-700">
                    <span>En portada</span>
                    <span className="h-px flex-1 bg-emerald-200"></span>
                  </div>

                  <p className="mt-5 text-2xl font-semibold leading-tight tracking-tight text-slate-900 md:text-3xl">
                    <Link
                      href={featuredHref}
                      className="transition-colors hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      {featuredPost.node.title}
                    </Link>
                  </p>

                  <p className="mt-4 text-sm leading-7 text-stone-600">
                    Nuestra elección del momento para empezar a leer.
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-stone-200/80 bg-white/70 px-4 py-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                        Seccion
                      </p>
                      <p className="mt-2 text-base font-medium text-slate-900">{featuredCategory}</p>
                    </div>
                    <div className="rounded-2xl border border-stone-200/80 bg-white/70 px-4 py-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                        Publicado
                      </p>
                      <p className="mt-2 text-base font-medium text-slate-900">{featuredDate || 'Reciente'}</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Link
                      href={featuredHref}
                      className="inline-flex items-center text-sm font-semibold text-slate-800 transition hover:text-emerald-800"
                    >
                      Leer más
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="mt-12 grid gap-10 xl:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="space-y-12">
              {featuredPost && (
                <div className="space-y-6">
                  <div className="flex flex-col gap-3 border-b border-stone-200 pb-5 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                        Reciente
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
                        Selección principal
                      </h2>
                    </div>
                    <p className="max-w-xl text-sm leading-7 text-stone-600">
                      Lo más fuerte de la portada, en limpio.
                    </p>
                  </div>

                  <PostList
                    post={featuredPost}
                    aspect="landscape"
                    preloadImage={true}
                    variant="featured"
                    showExcerpt={true}
                  />
                </div>
              )}

              {secondaryPosts.length > 0 && (
                <div className="grid gap-8 md:grid-cols-2">
                  {secondaryPosts.map((post) => (
                    <PostList
                      key={post._id}
                      post={post}
                      aspect="landscape"
                      preloadImage={true}
                      variant="secondary"
                      showExcerpt={true}
                    />
                  ))}
                </div>
              )}

              <div className="space-y-6">
                <div className="flex flex-col gap-3 border-b border-stone-200 pb-5 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                      Más del archivo
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
                      Sigue explorando
                    </h2>
                  </div>
                  <p className="max-w-xl text-sm leading-7 text-stone-600">
                    Más guías y destinos en la retícula.
                  </p>
                </div>

                <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
                  {morePosts.map((post) => (
                    <PostList
                      key={post._id}
                      post={post}
                      aspect="landscape"
                      preloadImage={true}
                      showExcerpt={false}
                    />
                  ))}
                </div>
              </div>
            </div>

            <aside className="hidden xl:block">
              <div className="sticky top-24 space-y-6">
                <div className="editorial-panel rounded-[1.75rem] border border-stone-200/80 p-6 shadow-sm">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                    Nota editorial
                  </span>
                  <p className="mt-4 text-sm leading-7 text-stone-600">
                    Rincones Mexicanos ahora presenta sus historias con mas aire, mejores jerarquias y una
                    lectura mas calmada desde la portada.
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

export const getStaticProps: GetStaticProps = async ({ preview = false }) => {
  const raw = await getAllPostsForHome(preview)
  const edges = (raw?.edges || []).filter(
    ({ node }) => node && !isEnglishGuidePost(node)
  )
  const allPosts = { ...raw, edges }

  return {
    props: { allPosts, preview },
  }
}
