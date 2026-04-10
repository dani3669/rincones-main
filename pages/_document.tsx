import { Head, Html, Main, NextScript } from 'next/document'

const orgSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://rinconesmexicanos.mx/#organization',
      name: 'Rincones Mexicanos',
      url: 'https://rinconesmexicanos.mx',
      description:
        'Bilingual travel and lifestyle blog covering Mexico — cenotes, national parks, beaches, and digital nomad guides for Mexico City.',
      sameAs: ['https://stayworkcdmx.com'],
    },
    {
      '@type': 'LodgingBusiness',
      '@id': 'https://stayworkcdmx.com/#lodging',
      name: 'StayWork CDMX',
      url: 'https://stayworkcdmx.com',
      description:
        'Furnished apartments in Mexico City for digital nomads, remote workers, and longer stays. Direct booking in Roma Norte and Narvarte with fast Wi-Fi, dedicated workspaces, and monthly discounts.',
      telephone: null,
      email: 'info@stayworkcdmx.com',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Mexico City',
        addressRegion: 'CDMX',
        addressCountry: 'MX',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.67',
        reviewCount: '280',
        bestRating: '5',
      },
      amenityFeature: [
        { '@type': 'LocationFeatureSpecification', name: 'Fast Wi-Fi', value: true },
        { '@type': 'LocationFeatureSpecification', name: 'Dedicated workspace', value: true },
        { '@type': 'LocationFeatureSpecification', name: '27" QHD monitor', value: true },
        { '@type': 'LocationFeatureSpecification', name: 'Self check-in', value: true },
        { '@type': 'LocationFeatureSpecification', name: 'Rooftop pool', value: true },
        { '@type': 'LocationFeatureSpecification', name: 'Monthly discounts', value: true },
      ],
      priceRange: '$$ (from $899 MXN/night)',
      numberOfRooms: '3',
    },
  ],
}

export default function Document() {
  return (
    <Html lang="es">
      <Head>
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM-friendly site summary" />
        {/* Third-party script origins: warm connections early (≤4 preconnects per PageSpeed guidance) */}
        <link rel="preconnect" href="https://ujs.alttext.ai" crossOrigin="" />
        <link rel="preconnect" href="https://cdn.affiliatable.io" crossOrigin="" />
        <link rel="preconnect" href="https://widget.getyourguide.com" crossOrigin="" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
        <script
          dangerouslySetInnerHTML={{
            __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `,
          }}
        />
      </body>
    </Html>
  )
}
