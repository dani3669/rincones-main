import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import Container from '../../../components/container'
import Layout from '../../../components/layout'
import { SITE_ORIGIN } from '../../../lib/site-config'

const YUCATAN_MAP_SRC = '/images/yucatan-cenotes-map.png'
const YUCATAN_MAP_OG = `${SITE_ORIGIN}${YUCATAN_MAP_SRC}`

const sectionClass = 'text-2xl font-semibold mb-4 mt-10 first:mt-0'
const listClass = 'list-disc pl-6 mb-6 space-y-2'

export default function YucatanCenotesPage() {
  return (
    <Layout preview={false}>
      <Head>
        <title>Cenotes en Yucatán | Visitar los mejores cenotes de Yucatán</title>
        <meta
          name="description"
          content="Más de 10.000 cenotes en la península: guía para elegir entre abiertos, cerrados y semiabiertos, con enlaces a nuestras guías de Ik Kil, Homún, Bacalar y más."
        />
        <link rel="canonical" href="https://rinconesmexicanos.mx/es/cenotes/yucatan" />
        <meta property="og:image" content={YUCATAN_MAP_OG} />
        <meta
          property="og:image:alt"
          content="Mapa ilustrado de Yucatán con cenotes, ríos subterráneos y sitios como Chichén Itzá, Mérida y Valladolid"
        />
      </Head>
      <Container>
        <header className="mx-auto mb-8 max-w-4xl">
          <figure className="overflow-hidden rounded-2xl border border-stone-200/80 bg-stone-50 shadow-sm">
            <Image
              src={YUCATAN_MAP_SRC}
              alt="Mapa ilustrado de la península de Yucatán: cenotes, ríos subterráneos, Chichén Itzá, Mérida, Valladolid y la ruta de los cenotes."
              width={1024}
              height={590}
              className="h-auto w-full"
              priority
            />
            <figcaption className="border-t border-stone-200/80 bg-white px-4 py-3 text-center text-xs text-stone-500">
              Mapa ilustrado de la península de Yucatán: cenotes, ciudades y sitios arqueológicos.
            </figcaption>
          </figure>
        </header>
        <article className="mx-auto max-w-2xl text-justify">
          <h1 className="mb-6 text-3xl font-bold">
            Cenotes en Yucatán | Visitar los mejores cenotes de Yucatán
          </h1>

          <p className="mb-6">
            Los cenotes en Yucatán son considerados patrimonio de la localidad. Según los últimos registros,
            tan solo la península de Yucatán cuenta con más de 10.000 cenotes, distribuidos por todo el
            territorio.
          </p>
          <p className="mb-6">
            Además, cada cenote cuenta con una belleza única e inigualable. Están llenos de misterio en su
            fondo cristalino, que suele guardar tradiciones y leyendas.
          </p>

          <h2 className={sectionClass}>Visitar los mejores cenotes de Yucatán en tu viaje a México</h2>
          <p className="mb-6">
            Los cenotes de Yucatán son ideales para bucear y hacer snorkel debido a sus aguas cristalinas con
            tonalidad azul turquesa. Eso permite una vista nítida cuando te adentras en sus profundidades, y son
            algunos de los más destacados de la región.
          </p>
          <p className="mb-6">
            Durante tu viaje a México no puedes dejar de visitar estos pozos naturales. Por la amplia oferta,
            aquí tienes una guía breve con ejemplos representativos y, al final, enlaces a{' '}
            <strong>nuestras guías publicadas</strong> en Rincones Mexicanos.
          </p>

          <h2 className={sectionClass}>Cenote Zací (Valladolid)</h2>
          <p className="mb-6">
            El cenote Zací, conocido también como cenote del sacrificio, es uno de los más destacados. Se
            encuentra en <Link href="/es/cenotes/valladolid">Valladolid</Link>, ciudad con una cantidad
            importante de pozos naturales — incluida nuestra guía del{' '}
            <Link href="/es/cenotes/valladolid/cenote-suytun">Cenote Suytún</Link>.
          </p>
          <p className="mb-6">
            Zací es un cenote abierto donde puedes tomar el sol mientras nadas en aguas azul oscuro. Cuenta con
            una cascada artificial y el acceso al agua es por escaleras; conviene bajar con cuidado. Con la
            entrada suelen incluir chaleco salvavidas, recomendable en profundidades considerables.
          </p>

          <h2 className={sectionClass}>
            Cenote Ik Kil (Chichén Itzá){' '}
            <Link
              href="/es/cenotes/yucatan/cenote-ik-kil"
              className="text-inherit underline decoration-slate-400 underline-offset-4 hover:decoration-slate-600"
            >
              — guía completa
            </Link>
          </h2>
          <p className="mb-6">
            El <Link href="/es/cenotes/yucatan/cenote-ik-kil">cenote Ik Kil</Link> suele citarse entre los más
            bellos de Yucatán. Está cerca de la zona arqueológica, a unos 3 km de Chichén Itzá. Es un cenote a
            cielo abierto: la abertura en la bóveda deja pasar la luz que se refleja en el agua.
          </p>
          <p className="mb-6">
            Se accede bajando una escalera en roca caliza. El ambiente es fresco por la roca. Tiene unos 60 m
            de diámetro, unos 25 m de altura en la cavidad y profundidad del orden de 40 m. Las raíces y lianas
            que cuelgan hacia el agua son parte de su imagen icónica. En el complejo suele haber lockers,
            estacionamiento, duchas y chalecos.
          </p>

          <h2 className={sectionClass}>Cenotes Dzitnup — agua dulce cerca de Valladolid</h2>
          <p className="mb-6">
            Los cenotes Dzitnup son dos pozos muy visitados en la comunidad de Dzitnup, cerca de Valladolid:
            el X&apos;keken y Samulá. Son tipo caverna, con estalactitas y estalagmitas. Entre ambos, X&apos;keken
            es el más fotografiado por las paredes rocosas y formaciones puntiagudas. Para seguir planificando la
            zona, revisa{' '}
            <Link href="/es/cenotes/valladolid">cenotes en Valladolid</Link>.
          </p>

          <h2 className={sectionClass}>Cenote Lol-Há, Yaxunah (Mulix)</h2>
          <p className="mb-6">
            En la comunidad de Yaxunah hay varios cenotes y cuevas. El Lol-Há tiene paredes empinadas, está en
            cavidad y gana profundidad; el chaleco salvavidas es buena idea. Para una experiencia documentada en
            la zona de Tixkokob, nuestra guía del{' '}
            <Link href="/es/cenotes/yucatan/cenote-yaax-ha">Cenote Yaax Ha</Link> complementa el viaje.
          </p>

          <h2 className={sectionClass}>Cenote Palomitas</h2>
          <p className="mb-6">
            Palomitas es popular para rappel y kayak en aguas cristalinas. Es una dolina grande, con sensación de
            inmensidad. Como cenote cerrado o semi-cerrado, combina cueva, estalactitas y ese aire de &quot;lugar
            escondido&quot;.
          </p>

          <h2 className={sectionClass}>Cenotes Noh-Mozón, Na Yah y Suhem (Pixyá)</h2>
          <p className="mb-6">
            Tres cenotes relativamente cercanos entre sí en Pixyá, en una zona más apartada del estado. Son
            paisajes enigmáticos: Noh-Mozón con luz que entra por una abertura en el techo; Na Yah semiabierto,
            con caída libre importante. Sirven como ejemplo de la variedad que aún queda por descubrir fuera de
            las rutas más masificadas.
          </p>

          <h2 className={sectionClass}>Cenote Xlacah (Dzibilchaltún)</h2>
          <p className="mb-6">
            Cerca del sitio arqueológico (como la zona del Templo de las Siete Muñecas), Xlacah es un cenote
            abierto, muy verde y rodeado de vegetación — ideal para visitas familiares y fotos. Para otra
            perspectiva de isla y formaciones en el agua, lee la{' '}
            <Link href="/es/cenotes/yucatan/cenote-sac-aua">guía del Cenote Sac Aua</Link>.
          </p>

          <h2 className={sectionClass}>Ruta de los cenotes en Yucatán — tipos de cenotes</h2>
          <p className="mb-6">
            La red de cenotes es resultado de procesos naturales: disolución de la roca caliza y colapsos de
            cuevas que dejan pozos de agua dulce. La lluvia alimenta el sistema y muchos cenotes se conectan
            bajo tierra.
          </p>
          <p className="mb-6">
            Los mayas los trataron como lugares sagrados y vías simbólicas al inframundo, asociados al dios de
            la lluvia. Hoy son a la vez patrimonio natural y cultural.
          </p>

          <h2 className={sectionClass}>¿Cuál es el mejor cenote de la península?</h2>
          <p className="mb-6">
            Hay cenotes abiertos, cerrados y semiabiertos; no hay un único &quot;mejor&quot; para todos. Entre los
            nombres que suelen salir en conversaciones de viajeros están el{' '}
            <Link href="/es/cenotes/yucatan/cenote-ik-kil">Ik Kil</Link>, cenotes de la ruta de Homún — como{' '}
            <Link href="/es/cenotes/yucatan/cenote-san-isidro">San Isidro</Link> — y experiencias de cueva como
            la <Link href="/es/cenotes/yucatan/caverna-maya">Caverna Maya</Link>. Hacia el sur de la península, el{' '}
            <Link href="/es/cenotes/yucatan/cenote-cocalitos">Cenote Cocalitos en Bacalar</Link> es otro mundo
            (laguna, estromatolitos), también con guía en el sitio.
          </p>
          <p className="mb-8">
            Consulta siempre horarios y precios antes de ir; muchos cenotes son comunitarios o privados y las
            reglas cambian según la temporada.
          </p>

          <h2 className="text-2xl font-semibold mb-4">Guías de cenotes en Yucatán en Rincones Mexicanos</h2>
          <p className="mb-4">Artículos listos para planificar tu ruta:</p>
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
              <Link href="/es/cenotes/yucatan/cenote-san-isidro">Cenote San Isidro (Homún)</Link>
            </li>
            <li>
              <Link href="/es/cenotes/yucatan/cenote-cocalitos">Cenote Cocalitos (Bacalar)</Link>
            </li>
            <li>
              <Link href="/es/cenotes/yucatan/caverna-maya">Caverna Maya</Link>
            </li>
          </ul>

          <hr className="mb-6 mt-10" />
          <p className="italic">
            Más rutas:{' '}
            <Link href="/es/cenotes/tulum">Cenotes en Tulum</Link>
            {' · '}
            <Link href="/es/cenotes/merida">Cenotes cerca de Mérida</Link>
            {' · '}
            <Link href="/es/cenotes/valladolid">Cenotes en Valladolid</Link>
            {' · '}
            <Link href="/es/cenotes">Índice de cenotes</Link>
          </p>
        </article>
      </Container>
    </Layout>
  )
}
