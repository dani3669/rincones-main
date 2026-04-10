import { GetStaticProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'
import { getEnPostsBySection } from '../../../lib/en-guides'
import type { EnGuidePost } from '../../../lib/en-guides'

type Props = { posts: EnGuidePost[] }

export default function RomaSurIndexPage({ posts }: Props) {
  return (
    <Layout preview={false}>
      <Head>
        <title>Roma Sur Guide for Digital Nomads</title>
        <meta
          name="description"
          content="English guides for remote workers in Roma Sur, Mexico City. Laptop-friendly cafés on Calle del Bajío and the quieter side of Roma."
        />
        <link rel="canonical" href="https://rinconesmexicanos.mx/en/roma-sur/" />
      </Head>
      <Container>
        <article className="mx-auto max-w-3xl">
          <h1 className="mb-4 text-3xl font-bold">Roma Sur Guide for Digital Nomads</h1>
          <p className="mb-6 text-lg">
            Roma Sur is the calmer half of Roma — strong café culture, especially along Calle del Bajío, with less foot traffic than Roma Norte.
          </p>
          <p className="mb-6 text-stone-700">
            For the denser nomad café grid and neighborhood comparisons (Polanco, Condesa), see the{' '}
            <Link href="/en/roma-norte/" className="text-emerald-800 underline hover:no-underline">
              Roma Norte hub
            </Link>
            . For airport, rideshare, and city-wide topics, see{' '}
            <Link href="/en/cdmx-nomad/" className="text-emerald-800 underline hover:no-underline">
              CDMX nomad
            </Link>
            .
          </p>
          <ul className="list-disc space-y-2 pl-6">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/en/${post.section}/${post.slug}`} className="hover:underline">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </article>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const posts = await getEnPostsBySection('roma-sur')
  return { props: { posts } }
}
