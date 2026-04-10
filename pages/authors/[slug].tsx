import { GetStaticPaths, GetStaticProps } from 'next'
import ErrorPage from 'next/error'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Container from '../../components/container'
import Layout from '../../components/layout'
import MoreStories from '../../components/more-stories'
import PostTitle from '../../components/post-title'
import { getAllAuthorsHasPublishedPost, getAuthorPost } from '../../lib/api'



export default function Authors({ post, posts, preview }) {
  const router = useRouter()
  const morePosts = posts

  if (!router.isFallback && !posts) {
    return <ErrorPage statusCode={404} />
  }

  return (

    <Layout preview={preview}>
      {posts && <Head><title>{posts[0].node.author.node.name}</title> </Head>}
      <Container>
        {router.isFallback ? (
          <PostTitle>Loading…</PostTitle>
        ) : (
          <>
            {posts && <div className="flex flex-col justify-center items-center leading-6 border-0 border-solid border-neutral-200 text-neutral-800">
              <div className="overflow-hidden relative w-20 h-20 rounded-full border-0 border-solid border-neutral-200">
                <span style={{ boxSizing: 'border-box', display: 'block', overflow: 'hidden', width: 'initial', height: 'initial', background: 'none', opacity: 1, border: '0px', margin: '0px', padding: '0px', position: 'absolute', inset: '0px' }} className="block overflow-hidden absolute p-0 m-0 bg-none border-0 border-solid opacity-100 border-neutral-200"><img alt=" " sizes="(max-width: 320px) 100vw, 320px" srcSet="   
        " src={posts[0].node.author.node.avatar.url} decoding="async" data-nimg="fill" style={{ position: 'absolute', inset: '0px', boxSizing: 'border-box', padding: '0px', border: 'none', margin: 'auto', display: 'block', width: '0px', height: '0px', minWidth: '100%', maxWidth: '100%', minHeight: '100%', maxHeight: '100%', objectFit: 'cover' }} className="block object-cover absolute p-0 m-auto w-0 min-w-full max-w-full h-0 min-h-full max-h-full align-middle" /></span>
              </div>
              <h1 className="mx-0 mt-2 mb-0 text-3xl font-semibold tracking-tight leading-9 border-0 border-solid lg:text-3xl lg:leading-tight border-neutral-200">
                {posts && posts[0].node.author.node.name}
              </h1>
              <div className="flex px-5 mx-auto mt-2 max-w-xl text-center border-0 border-solid border-neutral-200 text-neutral-500">
                <p className="m-0 border-0 border-solid border-neutral-200">
                  {posts[0].node.author.node.description}
                </p>
              </div>
            </div>}
            <div className="container px-8 py-5 lg:py-8 mx-auto xl:px-5 max-w-screen-lg">
              {morePosts.length > 0 && (
              <MoreStories
                posts={morePosts}
                title="Más publicaciones"
                intro="Otros artículos publicados con esta firma en Rincones Mexicanos."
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
  const data = await getAuthorPost(+params.slug)
  if (!data?.edges?.length) {
    return {
      notFound: true,
    }
  }
  return {
    props: {
      preview,
      posts: data.edges,
    },
  }
}

export const getStaticPaths: GetStaticPaths = async () => {
  const allPosts = await getAllAuthorsHasPublishedPost()
  return {
    paths: allPosts.map((node) => `/authors/${node.databaseId}`) || [],
    fallback: false,
  }
}
