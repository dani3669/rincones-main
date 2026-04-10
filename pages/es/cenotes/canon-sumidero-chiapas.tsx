import { GetStaticProps } from 'next'
import { ArticleJsonLd } from 'next-seo'
import Head from 'next/head'
import Link from 'next/link'
import AuthorCard from '../../../components/auhtorCard'
import Container from '../../../components/container'
import Header from '../../../components/header'
import Layout from '../../../components/layout'
import MoreStories from '../../../components/more-stories'
import PostBody from '../../../components/post-body'
import PostHeader from '../../../components/post-header'
import SectionSeparator from '../../../components/section-separator'
import Tags from '../../../components/tags'
import { DEFAULT_POST_COVER_SRC } from '../../../lib/default-post-image'
import { getPostAndMorePosts } from '../../../lib/api'

const CANONICAL_PATH = '/es/cenotes/canon-sumidero-chiapas'
const SITE = 'https://rinconesmexicanos.mx'

export default function CanonSumideroPost({ post, posts }) {
  const morePosts = posts?.edges
  const seo = post?.seo || {}
  const seoPublished = seo.opengraphPublishedTime || post?.date
  const seoModified = seo.opengraphModifiedTime || post?.date
  const seoTest = seo.metaDesc || ''
  const title =
    seo.twitterDescription !== '' && seo.twitterDescription ? seo.twitterDescription : post?.title
  const ogImage =
    post.featuredImage?.node?.sourceUrl || `${SITE}${DEFAULT_POST_COVER_SRC}`

  return (
    <Layout preview={false}>
      <Container>
        <Head>
          <title>{post.title}</title>
          <link rel="canonical" href={`${SITE}${CANONICAL_PATH}`} />
          <meta name="robots" content="all" />
          <link rel="alternate" hrefLang="es-MX" href={`${SITE}${CANONICAL_PATH}`} />
          <meta name="description" content={seoTest} />
          <meta property="og:locale" content="es_MX" />
          <meta property="og:image" content={ogImage} key="og-image" />
          <meta property="og:title" content={title} />
          <meta property="og:url" content={`${SITE}${CANONICAL_PATH}`} />
          <meta property="og:type" content="article" />
        </Head>
        <Header />
        <article>
          <nav className="mx-auto mb-6 max-w-2xl text-sm text-stone-600">
            <Link href="/es/cenotes" className="hover:text-emerald-800">
              Cenotes y naturaleza
            </Link>
            <span className="mx-2 text-stone-400">/</span>
            <span className="text-stone-700">Chiapas</span>
          </nav>
          <ArticleJsonLd
            type="Blog"
            url={`${SITE}${CANONICAL_PATH}`}
            headline={post.title}
            image={ogImage ? [ogImage] : []}
            datePublished={seoPublished}
            dateModified={seoModified}
            author={post.author?.name || post.author?.node?.name}
            description="Guía del Cañón del Sumidero, Chiapas — precios, miradores y recorrido en lancha."
          />
          <PostHeader
            title={title}
            coverImage={post.featuredImage}
            date={post.date}
            author={post.author}
            categories={post.categories}
            locale="es"
          />
          <PostBody content={post.content} />
          <footer>
            {post.tags?.edges?.length > 0 && <Tags tags={post.tags} />}
          </footer>
          {post.author && <AuthorCard author={post.author} />}
        </article>
        <SectionSeparator />
        <div className="container mx-auto max-w-screen-lg px-8 py-5 lg:py-8 xl:px-5">
          {morePosts && morePosts.length > 0 ? (
            <MoreStories
              posts={morePosts}
              title="Te puede interesar"
              intro="Relacionadas por categorías y etiquetas; si hace falta, se añaden entradas recientes."
            />
          ) : null}
        </div>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps = async () => {
  const data = await getPostAndMorePosts('canon-sumidero-chiapas', false, undefined)
  if (!data?.post?.slug) {
    return { notFound: true }
  }
  return {
    props: {
      preview: false,
      post: data.post,
      posts: data.posts,
    },
  }
}
