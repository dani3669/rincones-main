import { GetStaticPaths, GetStaticProps } from 'next'
import { ArticleJsonLd, NextSeo, SocialProfileJsonLd } from 'next-seo'
import ErrorPage from 'next/error'
import Head from 'next/head'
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
import Tags from '../../components/tags'
import { getAllPostsWithSlug, getAllPostWithoutACategory, getPostAndMorePosts } from '../../lib/api'

export default function Post({ post, posts, preview }) {
  const router = useRouter()
  const morePosts = posts?.edges

  if (!router.isFallback && !post?.slug) {
    return <ErrorPage statusCode={404} />
  }
  let seoTest = ""
  let title = ""
  if (post?.seo) {
    seoTest = post?.seo.metaDesc
  }
  if (post?.seo) { title = post?.seo.twitterDescription !== "" ? post?.seo.twitterDescription : post.title }
  let slug = ""
  if (post?.slug) { slug = post.slug }
  return (
    <Layout preview={preview}>
      <Container>
        <Header />
        {router.isFallback ? (
          <PostTitle>Loading…</PostTitle>
        ) : (
          <>
              <article>
              <ArticleJsonLd
                type="Blog"
                url="https://rinconesmexicanos.mx"
                title={post.title}
                images={[
                ]}
                datePublished={post.seo.opengraphPublishedTime}
                dateModified={post.seo.opengraphModifiedTime}
                authorName={post.author.name}
                description="¡Ven a explorar la rica cultura y naturaleza  de México con nosotros! ¡Únete a este viaje de aprendizaje y descubrimiento! "
              />
              <Head>
                <title>
                  {post.title}
                </title>
                <link rel="canonical" href={`https://rinconesmexicanos.mx/posts/${slug}`}></link>
                <meta name="robots" content="all" />
                <link rel="alternate" hrefLang="es-MX" href={`https://rinconesmexicanos.mx/posts/${slug}`} />
                <meta property="googlebot" content="follow" />
                <meta name="description" content={seoTest} />
                <meta property="og:locale" content="es_ES" />
                <meta property="og:image" content={post.featuredImage?.node.sourceUrl} key="og-image" />
                <meta property="og:title" content={title} />
                <meta property="og:url" content={`https://rinconesmexicanos.mx/posts/${slug}`} />
                <meta property="og:type" content="website" />
                <ArticleJsonLd
                  type="Blog"
                  url="https://rinconesmexicanos.mx"
                  title={post.title}
                  images={[
                  ]}
                  datePublished={post.seo.opengraphPublishedTime}
                  dateModified={post.seo.opengraphModifiedTime}
                  authorName={post.author.name}
                  description="¡Ven a explorar la rica cultura y naturaleza  de México con nosotros! ¡Únete a este viaje de aprendizaje y descubrimiento! "
                />
              </Head>
              <NextSeo
                title={post.title}
                description={post.description}
                canonical={post.url}

                twitter={{
                  handle: "@Rincones_Mx",
                  site: "@Rincones_Mx",
                  cardType: "summary_large_image"
                }}
              />
              <PostHeader
                title={title}
                coverImage={post.featuredImage}
                date={post.date}
                author={post.author}
                categories={post.categories} />
              <PostBody content={post.content} />
              <footer>
                {post.tags.edges.length > 0 && <Tags tags={post.tags} />}
              </footer>
              {post.author && <AuthorCard author={post.author} />}
            </article>
            <SectionSeparator />
            <div className="container px-8 py-5 lg:py-8 mx-auto xl:px-5 max-w-screen-lg">
              {morePosts.length > 0 && <MoreStories posts={morePosts} />}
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
    revalidate: 10,
  }
}

export const getStaticPaths: GetStaticPaths = async () => {
  const allPosts = await getAllPostWithoutACategory()

  return {
    paths: allPosts.map((node ) => `/posts/${node}`) || [],
    fallback: true,
  }
}
