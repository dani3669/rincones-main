import Head from 'next/head'
import {
  ABOUT_URL,
  DEFAULT_OG_IMAGE_URL,
  PUBLISHER_NAME,
} from '../lib/site-config'
import { buildNewsOrArticleJsonLd } from '../lib/json-ld/news-and-article'

export type SeoArticleHeadProps = {
  documentTitle: string
  canonicalUrl: string
  /** Open Graph / Twitter title (may differ from <title>) */
  ogTitle: string
  description: string
  ogImage: string | undefined | null
  publishedIso: string
  modifiedIso: string
  authorName: string
  /** Multiple Person nodes in JSON-LD (overrides single `authorName` author block). */
  schemaAuthorPersons?: Array<{ name: string; url?: string }>
  /** `og:article:author` — use a real profile/about URL when the piece has a named author. */
  articleAuthorUrl?: string
  schemaType: 'NewsArticle' | 'Article'
  articleSection: string
  ogLocale: 'es_MX' | 'en_US'
  inLanguage: 'es-MX' | 'en-US'
  /** Optional extra <link rel="alternate" hrefLang="…" href="…" /> */
  alternates?: Array<{ hrefLang: string; href: string }>
}

/**
 * Discover / News-oriented head tags + JSON-LD (NewsArticle or Article).
 */
export default function SeoArticleHead({
  documentTitle,
  canonicalUrl,
  ogTitle,
  description,
  ogImage,
  publishedIso,
  modifiedIso,
  authorName,
  schemaAuthorPersons,
  articleAuthorUrl,
  schemaType,
  articleSection,
  ogLocale,
  inLanguage,
  alternates,
}: SeoArticleHeadProps) {
  const img = (ogImage && String(ogImage).trim()) || DEFAULT_OG_IMAGE_URL
  const jsonLd = buildNewsOrArticleJsonLd({
    schemaType,
    headline: ogTitle,
    description,
    imageUrls: [img],
    datePublished: publishedIso,
    dateModified: modifiedIso,
    authorName,
    schemaAuthorPersons,
    canonicalUrl,
    articleSection,
    inLanguage,
  })

  return (
    <Head>
      <title>{documentTitle}</title>
      <link rel="canonical" href={canonicalUrl} />
      {alternates?.map((a) => (
        <link key={`${a.hrefLang}-${a.href}`} rel="alternate" hrefLang={a.hrefLang} href={a.href} />
      ))}
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <meta property="googlebot" content="follow" />
      <meta name="description" content={description} />

      <meta property="og:title" content={ogTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={img} key="og-image" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content="article" />
      <meta property="og:site_name" content={PUBLISHER_NAME} />
      <meta property="og:locale" content={ogLocale} />
      <meta property="article:published_time" content={publishedIso} />
      <meta property="article:modified_time" content={modifiedIso} />
      <meta property="article:section" content={articleSection} />
      <meta property="article:author" content={articleAuthorUrl ?? ABOUT_URL} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={ogTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Head>
  )
}
