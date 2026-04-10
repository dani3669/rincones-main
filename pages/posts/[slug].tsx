import { GetStaticPaths, GetStaticProps } from 'next'
import ErrorPage from 'next/error'
import { useRouter } from 'next/router'
import AuthorCard from '../../components/auhtorCard'
import Container from '../../components/container'
import Header from '../../components/header'
import Layout from '../../components/layout'
import MoreStories from '../../components/more-stories'
import PostBody from '../../components/post-body'
import PostHeader from '../../components/post-header'
import PostTitle from '../../components/post-title'
import SectionSeparator from '../../components/section-separator'
import SeoArticleHead from '../../components/seo-article-head'
import Tags from '../../components/tags'
import { getAllPostsWithSlug, getPostAndMorePosts } from '../../lib/api'
import { getEnGuidePosts } from '../../lib/en-guides'
import { articleSectionFromWpCategories } from '../../lib/json-ld/news-and-article'
import { DEFAULT_OG_IMAGE_URL } from '../../lib/site-config'
import { pairPublishedModifiedForSchema } from '../../lib/wp-date-iso'

const SUMIDERO_SLUG = 'canon-sumidero-chiapas'

function postIsEnglishHub(post: { tags?: { edges?: Array<{ node?: { slug?: string } }> } } | null) {
  return Boolean(
    post?.tags?.edges?.some((e) => e?.node?.slug === 'rincones-en')
  )
}

export default function Post({ post, posts, preview }) {
  const router = useRouter()
  const morePosts = posts?.edges
  const seo = post?.seo || {}

  if (!router.isFallback && !post?.slug) {
    return <ErrorPage statusCode={404} />
  }
  let seoTest = ""
  let title = ""
  seoTest = seo.metaDesc || ""
  title = seo.twitterDescription !== "" && seo.twitterDescription ? seo.twitterDescription : post?.title
  let slug = ""
  if (post?.slug) { slug = post.slug }
  const isEnHub = post ? postIsEnglishHub(post) : false
  const ogImage =
    post?.featuredImage?.node?.sourceUrl || DEFAULT_OG_IMAGE_URL
  const { published, modified } = pairPublishedModifiedForSchema(
    seo.opengraphPublishedTime || post?.date,
    seo.opengraphModifiedTime || post?.date
  )
  const articleSection = articleSectionFromWpCategories(post?.categories, 'Guías')
  const authorName =
    post?.author?.node?.name || post?.author?.name || 'Rincones Mexicanos'
  const canonicalPosts = `https://rinconesmexicanos.mx/posts/${slug}`

  return (
    <Layout preview={preview}>
      <Container>
        <Header />
        {router.isFallback ? (
          <PostTitle>Loading…</PostTitle>
        ) : (
          <>
              <article>
              <SeoArticleHead
                documentTitle={post.title}
                canonicalUrl={canonicalPosts}
                ogTitle={title}
                description={seoTest}
                ogImage={ogImage}
                publishedIso={published}
                modifiedIso={modified}
                authorName={authorName}
                schemaType="Article"
                articleSection={articleSection}
                ogLocale="es_MX"
                inLanguage="es-MX"
                alternates={[
                  { hrefLang: 'x-default', href: canonicalPosts },
                  { hrefLang: 'es-MX', href: canonicalPosts },
                  ...(isEnHub ? [{ hrefLang: 'en', href: canonicalPosts }] : []),
                ]}
              />
              <PostHeader
                title={title}
                coverImage={post.featuredImage}
                date={post.date}
                author={post.author}
                categories={post.categories}
                locale={isEnHub ? 'en' : 'es'}
              />
              <PostBody
                content={post.content}
                compactImages={isEnHub}
                embedLocale={isEnHub ? 'en' : 'es'}
              />
              <footer>
                {post.tags.edges.length > 0 && <Tags tags={post.tags} />}
              </footer>
              {post.author && <AuthorCard author={post.author} />}
            </article>
            <SectionSeparator />
            <div className="container px-8 py-5 lg:py-8 mx-auto xl:px-5 max-w-screen-lg">
              {morePosts.length > 0 && (
                <MoreStories
                  posts={morePosts}
                  title="Te puede interesar"
                  intro="Relacionadas por categorías y etiquetas del artículo; si no bastan, se completan con lo más reciente del sitio."
                />
              )}
            </div>
          </>
        )}
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps = async ({
  params,
  preview = false,
  previewData,
}) => {
  const data = await getPostAndMorePosts(params?.slug, preview, previewData)

  return {
    props: {
      preview,
      post: data.post,
      posts: data.posts,
    },
  }
}

export const getStaticPaths: GetStaticPaths = async () => {
  const [allPosts, enGuides] = await Promise.all([
    getAllPostsWithSlug(),
    getEnGuidePosts(),
  ])
  const enSlugs = new Set(enGuides.map((p) => p.slug))

  return {
    paths:
      allPosts?.edges
        ?.filter(
          ({ node }) =>
            node?.slug && !enSlugs.has(node.slug) && node.slug !== SUMIDERO_SLUG
        )
        .map(({ node }) => `/posts/${node.slug}`) || [],
    fallback: false,
  }
}
