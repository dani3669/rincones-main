import { GetStaticProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'
import { getEnPostsBySection } from '../../../lib/en-guides'
import type { EnGuidePost } from '../../../lib/en-guides'

type Props = { posts: EnGuidePost[] }

export default function RomaNorteIndexPage({ posts }: Props) {
  return (
    <Layout preview={false}>
      <Head>
        <title>Roma Norte Guide for Digital Nomads</title>
        <meta
          name="description"
          content="English guides for remote workers in Roma Norte, Mexico City. Coffee shops, productivity tips, and neighborhood recommendations."
        />
        <link rel="canonical" href="https://rinconesmexicanos.mx/en/roma-norte/" />
      </Head>
      <Container>
        <article className="mx-auto max-w-3xl">
          <h1 className="mb-4 text-3xl font-bold">Roma Norte Guide for Digital Nomads</h1>
          <p className="mb-6 text-lg">
            Local recommendations for remote-friendly cafes, daily routines, and smart area planning.
          </p>
          <p className="mb-6 text-stone-700">
            For the quieter south half of the colonia (Calle del Bajío cafés), see the{' '}
            <Link href="/en/roma-sur/" className="text-emerald-800 underline hover:no-underline">
              Roma Sur hub
            </Link>
            . For city-wide arrival and transport guides (airport, rideshare, World Cup logistics), see{' '}
            <Link href="/en/cdmx-nomad/" className="text-emerald-800 underline hover:no-underline">
              CDMX nomad
            </Link>
            —everything under this hub is Roma-focused so your canonical neighborhood cluster stays clear.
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
  const posts = await getEnPostsBySection('roma-norte')
  return { props: { posts } }
}
