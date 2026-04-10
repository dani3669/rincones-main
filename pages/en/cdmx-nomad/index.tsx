import { GetStaticProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'
import { getEnPostsBySection } from '../../../lib/en-guides'
import type { EnGuidePost } from '../../../lib/en-guides'

type Props = { posts: EnGuidePost[] }

export default function CdmxNomadIndexPage({ posts }: Props) {
  return (
    <Layout preview={false}>
      <Head>
        <title>CDMX Nomad — Airport, transport & digital nomad guides</title>
        <meta
          name="description"
          content="English guides for Mexico City digital nomads: AICM airport transport, neighborhoods, and practical arrival tips."
        />
        <link rel="canonical" href="https://rinconesmexicanos.mx/en/cdmx-nomad/" />
      </Head>
      <Container>
        <article className="mx-auto max-w-3xl">
          <h1 className="mb-4 text-3xl font-bold">CDMX nomad</h1>
          <p className="mb-6 text-lg text-stone-700">
            Practical English guides for arriving and getting around Mexico City — starting with the airport
            in 2026.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/en/${post.section}/${post.slug}`} className="text-emerald-800 hover:underline">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-stone-600">
            <Link href="/en/" className="underline">
              ← All English guides
            </Link>
          </p>
        </article>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const posts = await getEnPostsBySection('cdmx-nomad')
  return { props: { posts } }
}
