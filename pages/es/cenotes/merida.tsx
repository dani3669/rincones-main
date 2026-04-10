import Head from 'next/head'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'

export default function MeridaCenotesPage() {
  return (
    <Layout preview={false}>
      <Head>
        <title>Los Mejores Cenotes Cerca de Mérida, Yucatán</title>
        <meta
          name="description"
          content="Guía de los cenotes más bonitos cerca de Mérida, Yucatán. Cenotes abiertos, semiabiertos y de caverna con tips, precios y cómo llegar."
        />
        <link rel="canonical" href="https://rinconesmexicanos.mx/es/cenotes/merida" />
      </Head>
      <Container>
        <article className="max-w-2xl mx-auto text-justify">
          <h1 className="text-3xl font-bold mb-6">Los Mejores Cenotes Cerca de Mérida, Yucatán</h1>

          <h2 className="text-2xl font-semibold mb-4">Cenotes cerca de Mérida que no te puedes perder</h2>
          <p className="mb-6">
            Mérida es la puerta de entrada a algunos de los cenotes más espectaculares de la península de
            Yucatán. A menos de una hora de la ciudad blanca, encontrarás opciones para todos los gustos.
          </p>

          <h2 className="text-2xl font-semibold mb-4">Cenotes abiertos</h2>
          <p className="mb-6">
            Los cenotes a cielo abierto son ideales para nadar y tomar el sol. Algunos de los mejores cerca
            de Mérida incluyen cenotes en la ruta de Cuzamá y Homún.
          </p>

          <h2 className="text-2xl font-semibold mb-4">Cenotes de caverna</h2>
          <p className="mb-6">
            Para una experiencia más mística, los cenotes subterráneos ofrecen aguas cristalinas en
            ambientes de cueva con formaciones de estalactitas.
          </p>

          <h2 className="text-2xl font-semibold mb-4">Tips prácticos</h2>
          <ul className="list-disc pl-6 mb-8 space-y-2">
            <li>Renta un carro en Mérida para mayor flexibilidad</li>
            <li>Lleva zapatos de agua — muchos cenotes tienen escaleras resbalosas</li>
            <li>Evita usar bloqueador solar químico — daña el ecosistema</li>
            <li>Los mejores días para ir son entre semana, temprano</li>
          </ul>

          <hr className="mb-6" />
          <p className="italic">
            Explora más rincones de México:{' '}
            <Link href="/es/cenotes/canon-sumidero-chiapas">Cañón del Sumidero, Chiapas</Link>{' '}
            ·{' '}
            <Link href="/es/cenotes/valladolid">Cenotes en Valladolid</Link>
          </p>
        </article>
      </Container>
    </Layout>
  )
}
