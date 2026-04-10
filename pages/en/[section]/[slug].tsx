import { GetStaticPaths, GetStaticProps } from 'next'
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/router'
import AuthorSocialLinks from '../../../components/author-social-links'
import CoverImage from '../../../components/cover-image'
import Container from '../../../components/container'
import Layout from '../../../components/layout'
import PostBody from '../../../components/post-body'
import SeoArticleHead from '../../../components/seo-article-head'
import { decodeHtmlEntities } from '../../../lib/decode-html-entities'
import RelatedEnGuides from '../../../components/related-en-guides'
import {
  getEnGuidePosts,
  getEnPost,
  loadEnGuideFaqJsonLd,
  pickRelatedEnGuides,
  type EnGuidePost,
} from '../../../lib/en-guides'
import { enSectionToArticleSection } from '../../../lib/json-ld/news-and-article'
import { pairPublishedModifiedForSchema } from '../../../lib/wp-date-iso'

export default function EnGuidePostPage({
  post,
  faqJsonLd,
  relatedEnGuides,
}: {
  post: EnGuidePost
  faqJsonLd: Record<string, unknown> | null
  relatedEnGuides: EnGuidePost[]
}) {
  const router = useRouter()
  if (router.isFallback) {
    return (
      <Layout preview={false}>
        <Container>
          <p>Loading...</p>
        </Container>
      </Layout>
    )
  }
  if (!post) {
    return null
  }

  const canonical = `https://rinconesmexicanos.mx/en/${post.section}/${post.slug}`
  const descriptionPlain = decodeHtmlEntities(post.description || '')
  const documentTitle = post.seoTitle ?? post.title
  const descriptionForMeta = post.seoDescription ?? descriptionPlain
  const metaAuthorName = post.byline?.namesLine || post.author
  const coverImageProp =
    post.featuredImage?.sourceUrl != null
      ? { node: { sourceUrl: post.featuredImage.sourceUrl } }
      : null

  const { published, modified } = pairPublishedModifiedForSchema(
    post.publishedIso || post.date,
    post.modifiedIso || post.lastmod
  )

  return (
    <Layout preview={false}>
      <SeoArticleHead
        documentTitle={documentTitle}
        canonicalUrl={canonical}
        ogTitle={documentTitle}
        description={descriptionForMeta}
        ogImage={post.featuredImage?.sourceUrl}
        publishedIso={published}
        modifiedIso={modified}
        authorName={metaAuthorName || 'Rincones Mexicanos'}
        schemaAuthorPersons={post.byline?.schemaAuthors}
        articleAuthorUrl={post.byline?.href}
        schemaType="NewsArticle"
        articleSection={enSectionToArticleSection(post.section)}
        ogLocale="en_US"
        inLanguage="en-US"
      />
      <Head>
        {metaAuthorName ? <meta name="author" content={metaAuthorName} /> : null}
        {post.tags?.length ? <meta name="keywords" content={post.tags.join(', ')} /> : null}
        {faqJsonLd ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
          />
        ) : null}
      </Head>
      <Container>
        <article className="mx-auto max-w-3xl text-left">
          <nav className="mb-6 text-sm text-stone-600">
            <Link href="/en/" className="hover:text-emerald-800">
              English guides
            </Link>
            <span className="mx-2 text-stone-400">/</span>
            <Link href={`/en/${post.section}/`} className="hover:text-emerald-800">
              {post.section.replace(/-/g, ' ')}
            </Link>
          </nav>
          <h1 className="mb-4 text-3xl font-bold leading-tight text-slate-900 md:text-4xl">{post.title}</h1>
          {coverImageProp ? (
            <div className="mb-6 flex justify-center md:mb-8">
              <CoverImage title={post.title} coverImage={coverImageProp} locale="en" />
            </div>
          ) : null}
          <p className="mb-2 text-lg text-stone-700">{descriptionPlain}</p>
          <div className="mb-8">
            {post.date ? (
              <p className="mb-3 text-sm text-stone-500">
                <time dateTime={post.date}>{post.date}</time>
              </p>
            ) : null}
            {post.byline ? (
              <aside className="flex gap-4 rounded-xl border border-stone-200 bg-stone-50/80 p-4">
                <div className="flex shrink-0 items-center -space-x-2">
                  {post.byline.avatars.map((a) => (
                    <Image
                      key={a.alt}
                      src={a.src}
                      alt={a.alt}
                      width={48}
                      height={48}
                      className="relative rounded-full border-2 border-white object-cover first:z-[1] last:z-[2]"
                    />
                  ))}
                </div>
                <div className="min-w-0 text-sm">
                  <p className="font-medium text-stone-800">
                    <a
                      href={post.byline.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-emerald-900 hover:underline"
                    >
                      {post.byline.namesLine}
                    </a>
                  </p>
                  <p className="mt-1 text-stone-600">{post.byline.bio}</p>
                  {post.byline.socialRows?.length ? (
                    <div className="mt-4 space-y-3 border-t border-stone-200/80 pt-3">
                      {post.byline.socialRows.map((row) => (
                        <div key={row.name} className="flex flex-wrap items-center gap-3 gap-y-2">
                          <span className="min-w-[7rem] text-xs font-semibold uppercase tracking-wide text-stone-500">
                            {row.name}
                          </span>
                          <AuthorSocialLinks social={row.social} iconSize={22} />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </aside>
            ) : post.author ? (
              <p className="text-sm text-stone-500">
                <span>By {post.author}</span>
              </p>
            ) : null}
          </div>
          <div className="en-guide-wp-content overflow-x-hidden">
            <PostBody content={post.contentHtml} compactImages embedLocale="en" />
          </div>
          {post.tags?.length ? (
            <div className="mt-10 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
          <RelatedEnGuides posts={relatedEnGuides} />
          <hr className="my-10 border-stone-200" />
          <p className="text-sm text-stone-600">
            Looking for Spanish guides?{' '}
            <Link href="/es/cenotes" className="text-emerald-800 underline">
              Visit the ES section
            </Link>
            .
          </p>
        </article>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const section = String(params?.section || '')
  const slug = String(params?.slug || '')
  const post = await getEnPost(section, slug)

  if (!post) {
    return { notFound: true }
  }

  const faqJsonLd = loadEnGuideFaqJsonLd(slug)
  const allEn = await getEnGuidePosts()
  const relatedEnGuides = pickRelatedEnGuides(allEn, section, slug, 6)

  return {
    props: {
      post,
      faqJsonLd,
      relatedEnGuides,
    },
  }
}

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getEnGuidePosts()
  return {
    paths: posts.map((post) => ({
      params: {
        section: post.section,
        slug: post.slug,
      },
    })),
    fallback: false,
  }
}
