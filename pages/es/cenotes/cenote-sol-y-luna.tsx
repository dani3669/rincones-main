import Head from 'next/head'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'

export default function CenoteSolYLunaPage() {
  return (
    <Layout preview={false}>
      <Head>
        <title>Cenote Sol y Luna: Guía para Visitarlo</title>
        <meta
          name="description"
          content="Todo lo que necesitas saber para visitar el Cenote Sol y Luna. Ubicación, precios, horarios y tips prácticos."
        />
        <link rel="canonical" href="https://rinconesmexicanos.mx/es/cenotes/cenote-sol-y-luna" />
      </Head>
      <Container>
        <article className="max-w-2xl mx-auto text-justify">
          <h1 className="text-3xl font-bold mb-6">Cenote Sol y Luna: Guía para Visitarlo</h1>

          <h2 className="text-2xl font-semibold mb-4">Cenote Sol y Luna</h2>
          <p className="mb-6">
            El Cenote Sol y Luna es uno de los cenotes más fotogénicos de la península de Yucatán, donde la
            luz natural crea efectos impresionantes al filtrarse por las aberturas de la roca.
          </p>

          <h2 className="text-2xl font-semibold mb-4">Cómo llegar</h2>
          <p className="mb-6">
            Ubicado en la zona de cenotes de Yucatán, es accesible en carro desde Mérida o Valladolid.
          </p>

          <h2 className="text-2xl font-semibold mb-4">Tips para tu visita</h2>
          <ul className="list-disc pl-6 mb-8 space-y-2">
            <li>Lleva zapatos de agua</li>
            <li>No uses bloqueador solar químico</li>
            <li>Lleva efectivo para la entrada</li>
            <li>Mejor ir entre semana para evitar multitudes</li>
          </ul>

          <hr className="mb-6" />
          <p className="italic">
            Descubre más cenotes:{' '}
            <Link href="/es/cenotes/merida">Cenotes en Mérida</Link>{' '}
            ·{' '}
            <Link href="/es/cenotes/valladolid">Cenotes en Valladolid</Link>{' '}
            ·{' '}
            <Link href="/es/cenotes/canon-sumidero-chiapas">Cañón del Sumidero</Link>
          </p>
        </article>
      </Container>
    </Layout>
  )
}
