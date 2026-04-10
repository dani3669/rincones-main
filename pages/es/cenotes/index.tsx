import Head from 'next/head'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'

const sectionClass = 'text-xl font-semibold mb-3 mt-8 first:mt-0'
const listClass = 'list-disc pl-6 mb-4 space-y-2'

export default function CenotesIndexPage() {
  return (
    <Layout preview={false}>
      <Head>
        <title>Cenotes de México: Guías Completas</title>
        <meta
          name="description"
          content="Guías completas de los mejores cenotes de México. Yucatán, Quintana Roo, Chiapas y más. Tips, precios y cómo llegar."
        />
        <link rel="canonical" href="https://rinconesmexicanos.mx/es/cenotes" />
      </Head>
      <Container>
        <article className="mx-auto max-w-2xl text-justify">
          <h1 className="mb-6 text-3xl font-bold">Cenotes de México: Guías Completas</h1>

          <h2 className="mb-4 text-2xl font-semibold">Los mejores cenotes de México</h2>
          <p className="mb-6">
            México tiene más de 6,000 cenotes, la mayoría concentrados en la península de Yucatán. Aquí
            encontrarás guías detalladas para planear tu visita a los más impresionantes.
          </p>

          <h3 className={sectionClass}>Cenotes en Tulum</h3>
          <ul className={listClass}>
            <li>
              <Link href="/es/cenotes/tulum/cenote-dos-ojos">Cenote Dos Ojos</Link>
            </li>
            <li>
              <Link href="/es/cenotes/tulum/cenote-calavera-tulum">Cenote Calavera</Link>
            </li>
            <li>
              <Link href="/es/cenotes/tulum/cenote-carwash">Cenote Carwash (Aktun Ha)</Link>
            </li>
            <li>
              <Link href="/es/cenotes/tulum/cenote-corazon">Cenote Corazón Paraíso</Link>
            </li>
            <li>
              <Link href="/es/cenotes/tulum/cenote-manati">Cenote Manatí (Casa Cenote)</Link>
            </li>
            <li>
              <Link href="/es/cenotes/tulum/cenote-sac-actun">Cenote Sac Actún</Link>
            </li>
            <li>
              <Link href="/es/cenotes/tulum/cenote-zacil-ha">Cenote Zacil Ha</Link>
            </li>
            <li>
              <Link href="/es/cenotes/tulum/cenote-sol-y-luna">Cenote Sol y Luna</Link>
            </li>
            <li>
              <Link href="/es/cenotes/tulum/cenote-taak-bi-ha-o-cenote-tak-be-ha-cenotes-en-tulum-yucatan">
                Cenote Taak Bi Ha
              </Link>
            </li>
            <li>
              <Link href="/es/cenotes/tulum/centote-xcaret-cancun">Parque Xcaret</Link>
            </li>
          </ul>

          <h3 className={sectionClass}>Cenotes cerca de Mérida</h3>
          <ul className={listClass}>
            <li>
              <Link href="/es/cenotes/merida/cenote-yax-kin">Cenote Yax Kin</Link>
            </li>
            <li>
              <Link href="/es/cenotes/merida/cenote-choo-ha">Cenote Choo Ha</Link>
            </li>
          </ul>

          <h3 className={sectionClass}>Cenotes en Valladolid</h3>
          <ul className={listClass}>
            <li>
              <Link href="/es/cenotes/valladolid/cenote-suytun">Cenote Suytún</Link>
            </li>
          </ul>

          <h3 className={sectionClass}>
            <Link href="/es/cenotes/yucatan">Cenotes en Yucatán</Link>
          </h3>
          <ul className={listClass}>
            <li>
              <Link href="/es/cenotes/yucatan/cenote-ik-kil">Cenote Ik-Kil</Link>
            </li>
            <li>
              <Link href="/es/cenotes/yucatan/cenote-yaax-ha">Cenote Yaax Ha</Link>
            </li>
            <li>
              <Link href="/es/cenotes/yucatan/cenote-sac-aua">Cenote Sac Aua</Link>
            </li>
            <li>
              <Link href="/es/cenotes/yucatan/cenote-san-isidro">Cenote San Isidro</Link>
            </li>
            <li>
              <Link href="/es/cenotes/yucatan/cenote-cocalitos">Cenote Cocalitos de Bacalar</Link>
            </li>
            <li>
              <Link href="/es/cenotes/yucatan/caverna-maya">Caverna Maya</Link>
            </li>
          </ul>

          <h3 className={sectionClass}>Chiapas y más</h3>
          <ul className={listClass}>
            <li>
              <Link href="/es/cenotes/canon-sumidero-chiapas">
                Cañón del Sumidero — Guía Completa 2026
              </Link>
            </li>
          </ul>

          <h3 className={sectionClass}>Otros destinos</h3>
          <ul className={listClass}>
            <li>
              <Link href="/posts/xochimilco-trajineras">Xochimilco Trajineras</Link>
            </li>
            <li>
              <Link href="/posts/playa-las-tortugas">Playa Las Tortugas, Nayarit</Link>
            </li>
            <li>
              <Link href="/posts/pueblo-magico-valquirico">Pueblo Mágico Val&apos;Quirico</Link>
            </li>
          </ul>

          <hr className="mb-6 mt-10" />
          <p className="italic">Rincones Mexicanos — Descubre la belleza de México</p>
        </article>
      </Container>
    </Layout>
  )
}
