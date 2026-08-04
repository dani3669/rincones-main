import { GetStaticProps } from 'next'
import Link from 'next/link'
import Head from 'next/head'
import Container from '../../components/container'
import Layout from '../../components/layout'
import { NEWS_TAG_LABEL } from '../../lib/news-tags'
import type { NewsPost } from '../../lib/news-local'

type Props = { posts: NewsPost[] }

export default function NewsIndex({ posts }: Props) {
  return (
    <Layout preview={false}>
      <Head>
        <title>Noticias de turismo en México | Rincones Mexicanos</title>
        <meta
          name="description"
          content="Noticias de turismo, destinos, visas de nómada digital y vida en México, resumidas con la fuente original a la vista."
        />
        <link rel="canonical" href="https://rinconesmexicanos.mx/news" />
      </Head>
      <Container>
        <section className="mt-12 max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Noticias
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Turismo en México, al día
          </h1>
          <p className="mt-4 text-lg leading-8 text-stone-600">
            Cambios de visado, nuevas rutas, destinos, temporadas y datos de
            viaje — resúmenes breves con la fuente original enlazada. Noticia
            real con fuente, siempre.
          </p>
        </section>

        <section className="mt-12 grid gap-8 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="group relative rounded-[1.75rem] border border-stone-200/80 bg-white p-3"
            >
              <Link
                href={`/news/${post.slug}`}
                className="absolute inset-0 z-[1] rounded-[1.75rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                aria-label={`Leer noticia: ${post.title}`}
              />
              <div className="relative z-[2] pointer-events-none p-2">
                {post.featuredImage && (
                  <img
                    src={post.featuredImage}
                    alt={`${post.title} — ilustración`}
                    width={1024}
                    height={1024}
                    loading="lazy"
                    className="mb-3 aspect-video w-full rounded-2xl border border-stone-200 object-cover"
                  />
                )}
                <div className="flex flex-wrap items-center gap-2 text-sm text-stone-500">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                    {NEWS_TAG_LABEL[post.tag] || 'Noticias'}
                  </span>
                  <span className="text-xs text-stone-300">•</span>
                  <time className="text-sm text-stone-500" dateTime={post.date}>
                    {post.date}
                  </time>
                </div>
                <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-800">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-7 text-stone-600">
                  {post.description}
                </p>
              </div>
            </article>
          ))}
        </section>

        {posts.length === 0 && (
          <p className="mt-12 text-stone-500">Sin noticias por ahora.</p>
        )}
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  // Import dinámico (server-only): evita bundlear fs/path en el cliente.
  const { getNewsPosts } = await import('../../lib/news-local')
  return { props: { posts: getNewsPosts() } }
}
