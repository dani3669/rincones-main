import Head from 'next/head'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'

export default function ValladolidCenotesPage() {
  return (
    <Layout preview={false}>
      <Head>
        <title>Los Mejores Cenotes en Valladolid, Yucatán</title>
        <meta
          name="description"
          content="Descubre los cenotes más impresionantes en Valladolid, Yucatán. Guía con cenotes cercanos, precios, horarios y cómo llegar."
        />
        <link rel="canonical" href="https://rinconesmexicanos.mx/es/cenotes/valladolid" />
      </Head>
      <Container>
        <article className="max-w-2xl mx-auto text-justify">
          <h1 className="text-3xl font-bold mb-6">Los Mejores Cenotes en Valladolid, Yucatán</h1>

          <h2 className="text-2xl font-semibold mb-4">Cenotes en Valladolid: La joya escondida de Yucatán</h2>
          <p className="mb-6">
            Valladolid, el pueblo mágico en el corazón de Yucatán, es uno de los mejores puntos de partida
            para explorar cenotes. Algunos de los más famosos del mundo están a minutos del centro.
          </p>

          <h2 className="text-2xl font-semibold mb-4">Cenotes imperdibles</h2>
          <p className="mb-6">
            Valladolid tiene cenotes a distancia caminable del centro histórico, algo que pocas ciudades en
            Yucatán pueden ofrecer.
          </p>

          <h2 className="text-2xl font-semibold mb-4">Cómo llegar</h2>
          <p className="mb-6">
            Valladolid está a 2 horas de Mérida y a 2.5 horas de Cancún por autopista. Los autobuses ADO
            conectan las tres ciudades varias veces al día.
          </p>

          <h2 className="text-2xl font-semibold mb-4">Combina tu visita</h2>
          <p className="mb-8">
            Valladolid es base perfecta para visitar Chichén Itzá (40 min) y Ek Balam (30 min), además de
            los cenotes.
          </p>

          <hr className="mb-6" />
          <p className="italic">
            Sigue explorando:{' '}
            <Link href="/es/cenotes/merida">Cenotes cerca de Mérida</Link>{' '}
            ·{' '}
            <Link href="/es/cenotes/canon-sumidero-chiapas">Cañón del Sumidero, Chiapas</Link>
          </p>
        </article>
      </Container>
    </Layout>
  )
}
