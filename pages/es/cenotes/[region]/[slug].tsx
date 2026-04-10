import { GetStaticPaths, GetStaticProps } from 'next'
import ErrorPage from 'next/error'
import { useRouter } from 'next/router'
import AuthorCard from '../../../../components/auhtorCard'
import Container from '../../../../components/container'
import Header from '../../../../components/header'
import Layout from '../../../../components/layout'
import MoreStories from '../../../../components/more-stories'
import PostBody from '../../../../components/post-body'
import PostHeader from '../../../../components/post-header'
import PostTitle from '../../../../components/post-title'
import SectionSeparator from '../../../../components/section-separator'
import SeoArticleHead from '../../../../components/seo-article-head'
import Tags from '../../../../components/tags'
import { getAllPostFromACategory, getPostAndMorePosts } from '../../../../lib/api'
import { articleSectionFromWpCategories } from '../../../../lib/json-ld/news-and-article'
import { DEFAULT_OG_IMAGE_URL } from '../../../../lib/site-config'
import { pairPublishedModifiedForSchema } from '../../../../lib/wp-date-iso'

const VALID_REGIONS = ['merida', 'valladolid', 'tulum', 'yucatan']

export default function EsCenotePost({ post, posts, preview, region }) {
  const router = useRouter()
  const morePosts = posts?.edges
  const seo = post?.seo || {}

  if (!router.isFallback && !post?.slug) {
    return <ErrorPage statusCode={404} />
  }

  const seoTest = seo.metaDesc || ''
  const title = seo.twitterDescription !== '' && seo.twitterDescription ? seo.twitterDescription : post?.title
  const slug = post?.slug || ''
  const canonical = `https://rinconesmexicanos.mx/es/cenotes/${region}/${slug}`
  const ogImage = post?.featuredImage?.node?.sourceUrl || DEFAULT_OG_IMAGE_URL
  const { published, modified } = pairPublishedModifiedForSchema(
    seo.opengraphPublishedTime || post?.date,
    seo.opengraphModifiedTime || post?.date
  )
  const articleSection = articleSectionFromWpCategories(post?.categories, 'Cenotes')
  const authorName =
    post?.author?.node?.name || post?.author?.name || 'Rincones Mexicanos'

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
                canonicalUrl={canonical}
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
                  { hrefLang: 'x-default', href: canonical },
                  { hrefLang: 'es-MX', href: canonical },
                ]}
              />
              <PostHeader
                title={title}
                coverImage={post.featuredImage}
                date={post.date}
                author={post.author}
                categories={post.categories}
              />
              <PostBody content={post.content} />
              <footer>{post.tags?.edges?.length > 0 && <Tags tags={post.tags} />}</footer>
              {post.author && <AuthorCard author={post.author} />}
            </article>
            <SectionSeparator />
            <div className="container px-8 py-5 lg:py-8 mx-auto xl:px-5 max-w-screen-lg">
              {morePosts?.length > 0 && (
                <MoreStories
                  posts={morePosts}
                  title="Te puede interesar"
                  intro="Relacionadas por categorías y etiquetas; si hace falta, se añaden entradas recientes."
                />
              )}
            </div>
          </>
        )}
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps = async ({ params, preview = false, previewData }) => {
  const region = String(params?.region || '')
  if (!VALID_REGIONS.includes(region)) {
    return { notFound: true }
  }

  const data = await getPostAndMorePosts(params?.slug, preview, previewData)
  return {
    props: {
      preview,
      post: data.post,
      posts: data.posts,
      region,
    },
  }
}

export const getStaticPaths: GetStaticPaths = async () => {
  const allPaths: string[] = []
  for (const region of VALID_REGIONS) {
    const slugs = await getAllPostFromACategory(region)
    for (const slug of slugs) {
      allPaths.push(`/es/cenotes/${region}/${slug}`)
    }
  }

  return {
    paths: allPaths,
    fallback: false,
  }
}
