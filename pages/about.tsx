import Head from 'next/head'
import Link from 'next/link'
import Container from '../components/container'
import Layout from '../components/layout'
import { PUBLISHER_NAME, SITE_ORIGIN } from '../lib/site-config'

const CANONICAL = `${SITE_ORIGIN}/about`

/**
 * Transparency page for Google News / Discover (editorial disclosures).
 * Replace CONTACT_EMAIL and CONTACT_WHATSAPP with your real values.
 */
const CONTACT_EMAIL = 'hola@rinconesmexicanos.mx'
const CONTACT_WHATSAPP_LABEL = '+52 … (añade tu número)'
const INSTAGRAM_URL = 'https://www.instagram.com/stayworkcdmx/'

export default function AboutPage() {
  return (
    <Layout preview={false}>
      <Head>
        <title>Sobre {PUBLISHER_NAME}</title>
        <meta
          name="description"
          content="Publicación bilingüe de viajes y vida en México: quiénes somos, contacto y política editorial."
        />
        <link rel="canonical" href={CANONICAL} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta property="og:title" content={`Sobre ${PUBLISHER_NAME}`} />
        <meta
          property="og:description"
          content="Fundadores, equipo editorial y política editorial de Rincones Mexicanos."
        />
        <meta property="og:url" content={CANONICAL} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="es_MX" />
      </Head>
      <Container>
        <article className="mx-auto max-w-2xl py-10 text-left text-stone-800">
          <h1 className="mb-6 text-3xl font-bold text-slate-900 md:text-4xl">
            Sobre Rincones Mexicanos
          </h1>
          <div className="prose prose-stone max-w-none space-y-6 text-lg leading-relaxed">
            <p>
              Rincones Mexicanos es una publicación bilingüe de viajes y estilo de vida fundada por{' '}
              <strong>Daniel</strong> y <strong>Analí</strong>, hosts de StayWork CDMX con más de 280
              reseñas de huéspedes en Roma Norte y Narvarte, Ciudad de México.
            </p>
            <p>
              Publicamos guías prácticas en español sobre cenotes, playas y destinos en México, y guías
              en inglés para nómadas digitales y viajeros que visitan la Ciudad de México.
            </p>

            <h2 className="mt-10 text-2xl font-bold text-slate-900">Nuestro equipo editorial</h2>
            <p>
              <strong>Daniel Angel Fidel</strong> — Editor y escritor principal. Desarrollador de
              software. Vive en Ciudad de México.{' '}
              <a
                className="text-emerald-800 underline"
                href="https://www.instagram.com/afdanniel/"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
              {' · '}
              <a
                className="text-emerald-800 underline"
                href="https://www.facebook.com/danniel.af.7/"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
              {' · '}
              <a
                className="text-emerald-800 underline"
                href="https://www.linkedin.com/in/daniel-angel-fidel/?locale=en"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </p>
            <p>
              <strong>Analí</strong> — Co-editora y fotógrafa. Arquitecta con licencia en México. Nacida
              en Ciudad de México, con experiencia en diseño y hospitalidad.{' '}
              <a
                className="text-emerald-800 underline"
                href="https://www.instagram.com/ana_lopez8827/"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
              {' · '}
              <a
                className="text-emerald-800 underline"
                href="https://www.facebook.com/profile.php?id=100087663895095"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
              {' · '}
              <a
                className="text-emerald-800 underline"
                href="https://twitter.com/ana_lopez8827"
                rel="noopener noreferrer"
              >
                X (Twitter)
              </a>
            </p>

            <h2 id="contacto" className="mt-10 scroll-mt-24 text-2xl font-bold text-slate-900">
              Contacto
            </h2>
            <p>
              Email:{' '}
              <a className="text-emerald-800 underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
              <br />
              WhatsApp: {CONTACT_WHATSAPP_LABEL}
              <br />
              Instagram:{' '}
              <a className="text-emerald-800 underline" href={INSTAGRAM_URL} rel="noopener noreferrer">
                @stayworkcdmx
              </a>
            </p>

            <h2 className="mt-10 text-2xl font-bold text-slate-900">Política editorial</h2>
            <p>
              Todo el contenido de Rincones Mexicanos está basado en experiencia directa. Los precios,
              horarios y datos de contacto se verifican antes de publicar y se actualizan regularmente.
              Cuando recomendamos StayWork CDMX, lo indicamos de forma transparente — es nuestra propia
              marca de hospitalidad.
            </p>
            <p>
              No aceptamos contenido patrocinado no declarado ni publicidad disfrazada de contenido
              editorial.
            </p>
          </div>
          <p className="mt-12 text-sm text-stone-500">
            <Link href="/" className="text-emerald-800 underline">
              ← Volver al inicio
            </Link>
          </p>
        </article>
      </Container>
    </Layout>
  )
}
