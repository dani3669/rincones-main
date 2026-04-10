import Head from 'next/head'
import Link from 'next/link'
import Layout from '../../components/layout'
import { SITE_ORIGIN } from '../../lib/site-config'

/**
 * WP suele enlazar al usuario 1; no generamos /authors/1 desde [slug] (solo autores con posts).
 * Página 200 + enlace visible para rastreadores sin seguir 301 (p. ej. auditorías con JS off).
 */
export default function LegacyAuthorOnePage() {
  const canonical = `${SITE_ORIGIN}/about`
  return (
    <Layout preview={false}>
      <Head>
        <title>Sobre el equipo — Rincones Mexicanos</title>
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href={canonical} />
        <meta httpEquiv="refresh" content="0;url=/about" />
      </Head>
      <main className="mx-auto max-w-lg px-6 py-16 text-center text-stone-700">
        <p className="text-sm leading-7">
          Información del autor y contacto editorial:{' '}
          <Link href="/about" className="font-semibold text-emerald-800 underline">
            Sobre Rincones Mexicanos
          </Link>
          .
        </p>
      </main>
    </Layout>
  )
}
