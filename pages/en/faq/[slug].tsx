import { GetStaticPaths, GetStaticProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'
import { SITE_ORIGIN, PUBLISHER_NAME, ABOUT_URL, PUBLISHER_LOGO_URL } from '../../../lib/site-config'

type FaqPage = {
  slug: string
  question: string
  shortAnswer: string
  details: string
  relatedGuide: string
  relatedGuideLabel: string
  stayworkCta: string
  tags: string[]
}

export default function FaqPageRoute({ faq }: { faq: FaqPage }) {
  const canonical = `${SITE_ORIGIN}/en/faq/${faq.slug}`
  const title = `${faq.question} | ${PUBLISHER_NAME}`
  const description = faq.shortAnswer.slice(0, 160)

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${faq.shortAnswer} ${faq.details}`,
        },
      },
    ],
  }

  const webPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: faq.question,
    description: faq.shortAnswer,
    url: canonical,
    publisher: {
      '@type': 'Organization',
      name: PUBLISHER_NAME,
      logo: { '@type': 'ImageObject', url: PUBLISHER_LOGO_URL },
      url: SITE_ORIGIN,
    },
    isPartOf: { '@type': 'WebSite', url: SITE_ORIGIN, name: PUBLISHER_NAME },
    inLanguage: 'en-US',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'English Guides', item: `${SITE_ORIGIN}/en/` },
        { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${SITE_ORIGIN}/en/faq/` },
        { '@type': 'ListItem', position: 3, name: faq.question, item: canonical },
      ],
    },
  }

  return (
    <Layout preview={false}>
      <Head>
        <title>{title}</title>
        <link rel="canonical" href={canonical} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta name="description" content={description} />
        <meta property="og:title" content={faq.question} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content={PUBLISHER_NAME} />
        <meta property="og:locale" content="en_US" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={faq.question} />
        <meta name="twitter:description" content={description} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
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

          <h1 className="mb-6 text-3xl font-bold leading-tight text-slate-900 md:text-4xl">
            {faq.question}
          </h1>

          <div className="mb-8 rounded-xl border-l-4 border-emerald-600 bg-emerald-50/60 p-6">
            <p className="text-lg font-medium text-slate-800">
              <strong>Short answer:</strong> {faq.shortAnswer}
            </p>
          </div>

          <div className="prose prose-stone prose-lg mb-8">
            <h2>The full picture</h2>
            <p>{faq.details}</p>
          </div>

          {faq.relatedGuide && (
            <div className="mb-8 rounded-lg border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold uppercase tracking-wide text-stone-500">
                Read the full guide
              </p>
              <Link
                href={faq.relatedGuide}
                className="mt-1 block text-lg font-medium text-emerald-800 hover:underline"
              >
                {faq.relatedGuideLabel} →
              </Link>
            </div>
          )}

          <div className="mb-10 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-6">
            <p className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
              🏠 StayWork CDMX
            </p>
            <p className="text-stone-700">{faq.stayworkCta}</p>
            <a
              href="https://stayworkcdmx.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Book direct at StayWork →
            </a>
          </div>

          {faq.tags?.length ? (
            <div className="flex flex-wrap gap-2">
              {faq.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          <hr className="my-10 border-stone-200" />

          <div className="text-sm text-stone-600">
            <p className="font-medium mb-2">More frequently asked questions:</p>
            <ul className="space-y-1">
              {/* These will be populated at build time */}
            </ul>
            <p className="mt-4">
              <Link href="/en/" className="text-emerald-800 underline">
                ← Back to all English guides
              </Link>
            </p>
          </div>
        </article>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const slug = String(params?.slug || '')
  const fs = await import('fs')
  const path = await import('path')
  const faqPath = path.join(process.cwd(), 'content/en/faq-pages.json')
  const faqs: FaqPage[] = JSON.parse(fs.readFileSync(faqPath, 'utf8'))
  const faq = faqs.find((f) => f.slug === slug)

  if (!faq) return { notFound: true }
  return { props: { faq } }
}

export const getStaticPaths: GetStaticPaths = async () => {
  const fs = await import('fs')
  const path = await import('path')
  const faqPath = path.join(process.cwd(), 'content/en/faq-pages.json')
  const faqs: FaqPage[] = JSON.parse(fs.readFileSync(faqPath, 'utf8'))

  return {
    paths: faqs.map((f) => ({ params: { slug: f.slug } })),
    fallback: false,
  }
}
