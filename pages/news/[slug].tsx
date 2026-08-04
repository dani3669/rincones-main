import { GetStaticProps, GetStaticPaths } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Container from '../../components/container'
import Layout from '../../components/layout'
import SeoArticleHead from '../../components/seo-article-head'
import PostBody from '../../components/post-body'
import { NEWS_TAG_LABEL } from '../../lib/news-tags'
import type { NewsPost } from '../../lib/news-local'

type Props = { post: NewsPost }

export default function NewsArticle({ post }: Props) {
  const router = useRouter()
  if (router.isFallback) return null
  if (!post) return null

  const url = `https://rinconesmexicanos.mx/news/${post.slug}`
  const publishedIso = `${post.date}T09:00:00-06:00`

  return (
    <Layout preview={false}>
      <SeoArticleHead
        documentTitle={`${post.title} | Rincones Mexicanos`}
        canonicalUrl={url}
        ogTitle={post.title}
        description={post.description}
        ogImage={post.featuredImage}
        publishedIso={publishedIso}
        modifiedIso={publishedIso}
        authorName="Rincones Mexicanos"
        schemaType="NewsArticle"
        articleSection={NEWS_TAG_LABEL[post.tag] || 'Noticias'}
        ogLocale="es_MX"
        inLanguage="es-MX"
      />
      <Container>
        <article className="mx-auto max-w-3xl py-10 text-left">
          <nav className="mb-6 text-sm text-stone-600">
            <Link href="/news" className="hover:text-emerald-800">
              Noticias
            </Link>
            <span className="mx-2 text-stone-400">/</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
              {NEWS_TAG_LABEL[post.tag] || 'Noticias'}
            </span>
          </nav>

          <h1 className="mb-4 text-3xl font-bold leading-tight text-slate-900 md:text-4xl">
            {post.title}
          </h1>
          <p className="mb-2 text-lg text-stone-700">{post.description}</p>

          <div className="mb-8">
            <time className="text-sm text-stone-500" dateTime={post.date}>
              {post.date}
            </time>
          </div>

          {post.featuredImage && (
            <figure className="mb-8">
              <img
                src={post.featuredImage}
                alt={`${post.title} — ilustración`}
                width={1024}
                height={1024}
                loading="eager"
                className="aspect-video w-full rounded-2xl border border-stone-200 object-cover"
              />
              {post.imageIsAi && (
                <figcaption className="mt-2 text-xs text-stone-400">
                  Imagen ilustrativa generada con IA — no es fotografía del
                  evento.
                </figcaption>
              )}
            </figure>
          )}

          {post.sourceUrl && (
            <div className="mb-8 rounded-xl border border-stone-200 bg-stone-50/80 p-4 text-sm leading-6 text-stone-600">
              <strong className="text-stone-700">Fuente original:</strong>{' '}
              <a
                href={post.sourceUrl}
                target="_blank"
                rel="noopener nofollow"
                className="font-medium text-emerald-800 underline underline-offset-2 hover:text-emerald-900"
              >
                {post.sourceName || post.sourceUrl}
              </a>
              <span>
                {' '}
                — resumen informativo de Rincones Mexicanos. Consulta la fuente
                para el detalle completo.
              </span>
            </div>
          )}

          <div className="post-body-content">
            <PostBody content={post.contentHtml} embedLocale="es" />
          </div>

          <hr className="my-10 border-stone-200" />
          <p className="text-sm text-stone-600">
            ¿Planeas quedarte un mes o más en CDMX?{' '}
            <a
              href="https://stayworkcdmx.com"
              target="_blank"
              rel="noopener"
              className="text-emerald-800 underline"
            >
              StayWork CDMX
            </a>{' '}
            — departamentos amueblados en Roma Norte y Narvarte.
          </p>
        </article>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props, { slug: string }> = async ({
  params,
}) => {
  // Import dinámico (server-only): evita bundlear fs/path en el cliente.
  const { getNewsPost } = await import('../../lib/news-local')
  const post = params?.slug ? getNewsPost(params.slug) : undefined
  if (!post) return { notFound: true }
  return { props: { post } }
}

export const getStaticPaths: GetStaticPaths = async () => {
  const { getNewsPosts } = await import('../../lib/news-local')
  const posts = getNewsPosts()
  return {
    paths: posts.map((p) => ({ params: { slug: p.slug } })),
    fallback: false,
  }
}
