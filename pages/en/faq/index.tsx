import { GetStaticProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'
import { SITE_ORIGIN, PUBLISHER_NAME } from '../../../lib/site-config'

type FaqItem = {
  slug: string
  question: string
  shortAnswer: string
  tags: string[]
}

export default function FaqIndexPage({ faqs }: { faqs: FaqItem[] }) {
  const canonical = `${SITE_ORIGIN}/en/faq/`
  const title = `Frequently Asked Questions About Mexico City for Digital Nomads | ${PUBLISHER_NAME}`
  const description =
    'Answers to the most common questions about living, working, and staying in Mexico City as a digital nomad or expat. Safety, rent, visas, internet, neighborhoods, and more.'

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.shortAnswer,
      },
    })),
  }

  return (
    <Layout preview={false}>
      <Head>
        <title>{title}</title>
        <link rel="canonical" href={canonical} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={PUBLISHER_NAME} />
        <meta property="og:locale" content="en_US" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </Head>
      <Container>
        <article className="mx-auto max-w-3xl">
          <nav className="mb-6 text-sm text-stone-600">
            <Link href="/en/" className="hover:text-emerald-800">
              English guides
            </Link>
            <span className="mx-2 text-stone-400">/</span>
            <span>FAQ</span>
          </nav>

          <h1 className="mb-4 text-3xl font-bold leading-tight text-slate-900 md:text-4xl">
            Mexico City FAQ for Digital Nomads
          </h1>
          <p className="mb-8 text-lg text-stone-700">
            Quick answers to the questions our guests ask most. Each answer links to a full guide
            with more detail.
          </p>

          <div className="space-y-6">
            {faqs.map((faq) => (
              <Link
                key={faq.slug}
                href={`/en/faq/${faq.slug}`}
                className="block rounded-xl border border-stone-200 bg-white p-6 transition hover:border-emerald-300 hover:shadow-md"
              >
                <h2 className="mb-2 text-xl font-semibold text-slate-900">{faq.question}</h2>
                <p className="text-stone-600 line-clamp-2">{faq.shortAnswer}</p>
                <span className="mt-3 inline-block text-sm font-medium text-emerald-700">
                  Read full answer →
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-12 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-6 text-center">
            <p className="mb-2 text-lg font-bold text-emerald-800">
              Planning your stay in Mexico City?
            </p>
            <p className="mb-4 text-stone-700">
              StayWork CDMX offers furnished apartments in Roma Norte built for remote workers.
              Fast Wi-Fi, dedicated desk, rooftop pool — book direct.
            </p>
            <a
              href="https://stayworkcdmx.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-lg bg-emerald-700 px-6 py-3 font-semibold text-white hover:bg-emerald-800"
            >
              Visit StayWork CDMX →
            </a>
          </div>

          <hr className="my-10 border-stone-200" />
          <p className="text-sm text-stone-600">
            <Link href="/en/" className="text-emerald-800 underline">
              ← Back to all English guides
            </Link>
          </p>
        </article>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps = async () => {
  const fs = await import('fs')
  const path = await import('path')
  const faqPath = path.join(process.cwd(), 'content/en/faq-pages.json')
  const faqs = JSON.parse(fs.readFileSync(faqPath, 'utf8')).map(
    (f: { slug: string; question: string; shortAnswer: string; tags: string[] }) => ({
      slug: f.slug,
      question: f.question,
      shortAnswer: f.shortAnswer,
      tags: f.tags,
    })
  )
  return { props: { faqs } }
}
