import Head from 'next/head'
import Link from 'next/link'
import Layout from '../../../components/layout'
import { SITE_ORIGIN } from '../../../lib/site-config'

/**
 * WP/Cloudflare pueden dejar href a /cdn-cgi/l/email-protection en HTML estático.
 * Sin worker de CF, esa ruta no existe; damos 200 con contacto en /about#contacto.
 */
export default function EmailProtectionFallbackPage() {
  const canonical = `${SITE_ORIGIN}/about`
  return (
    <Layout preview={false}>
      <Head>
        <title>Contacto — Rincones Mexicanos</title>
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href={canonical} />
        <meta httpEquiv="refresh" content="0;url=/about#contacto" />
      </Head>
      <main className="mx-auto max-w-lg px-6 py-16 text-center text-stone-700">
        <p className="text-sm leading-7">
          Para contacto editorial, visita{' '}
          <Link href="/about#contacto" className="font-semibold text-emerald-800 underline">
            la página Sobre nosotros
          </Link>
          .
        </p>
      </main>
    </Layout>
  )
}
