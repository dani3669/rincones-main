import { GetStaticProps } from 'next'
import { OrganizationJsonLd, WebPageJsonLd } from 'next-seo'
import Head from 'next/head'
import Container from '../components/container'
import Layout from '../components/layout'
import PostList from '../components/postList'
import Logo from '../components/rinconesLogo'
import { getAllPostsForHome } from '../lib/api'

export default function Index({ allPosts: { edges }, preview }) {
  const heroPost = edges[0]?.node
  const morePosts = edges.slice(0)

  return (
    <Layout preview={preview}>
      <div id="ezoic-accreditation-container">
        <WebPageJsonLd
          description="¡Ven a explorar la rica cultura y naturaleza  de México con nosotros! ¡Únete a este viaje de aprendizaje y descubrimiento! "
          id="https://rinconesmexicanos.mx"
          lastReviewed="2022-10-27T05:59:02.085Z"
          reviewedBy={{
            type: 'Sebastian',
            name: 'Angel Alejandro',
          }}
        />
        <OrganizationJsonLd
          type="Corporation"
          id="https://rinconesmexicanos.mx/"
          logo="https://imagedelivery.net/4G76UmxSRqrKEr5gc2Ed_w/deee4fbe-cfa7-49d8-d0f7-ede86d4bd700/mobile"
          legalName="Rincones Mexicanos Inc."
          name="Rincones Mexicanos"
          url={'https://rinconesmexicanos.mx/'}
        />
        <Head>
          <meta property="og:description" content="¡Ven a explorar la rica cultura y naturaleza  de México con nosotros! ¡Únete a este viaje de aprendizaje y descubrimiento!" />
          <meta property="og:type" content="website" />
          <meta
            name="description"
            content={`El lugar donde redescubrir México  playas, islas, cenotes, lagunas...🇲🇽🦅,`}
          />
          <title>Rincones Mexicanos | Aquí encontrarás los rincones más turísticos, no tan turísticos y secretos de México. </title>
        </Head>
        <Container>
          
          <div>
            <div style={{ display: "flex", maxHeight: "23rem", justifyContent: "center" }}>
              <Logo></Logo>
            </div>
          {/* Ezoic - top_of_page - top_of_page*/}
            <div style={{ display: "flex", flexDirection: "row" }}>
              <div>  {/*  Ezoic - sidebar_floating_1 - sidebar_floating_1*/}
                <div style={{minHeight: "5rem", minWidth:"3rem"}} id="ezoic-pub-ad-placeholder-104"> </div>
                {/* Ezoic - sidebar_floating_1 - sidebar_floating_1*/}</div>
              <div>
                <div className="grid gap-10 lg:gap-10 md:grid-cols-2 ">
                  {morePosts.slice(0, 2).map(post => (
                    <PostList
                      key={post._id}
                      post={post}
                      aspect="landscape"
                      preloadImage={true}
                    />
                  ))}
                </div>
                <div className="grid gap-10 mt-10 lg:gap-10 md:grid-cols-2 xl:grid-cols-3 ">
                  {morePosts.slice(2,).map(post => (
                    <PostList
                      key={post._id}
                      post={post}
                      aspect="landscape"
                      preloadImage={true}
                    />
                  ))}
                </div>
                <div>     <div>  {/*  Ezoic - sidebar_floating_1 - sidebar_floating_1*/}
                  <div id="ezoic-pub-ad-placeholder-104"> </div>
                  {/* Ezoic - sidebar_floating_1 - sidebar_floating_1*/}</div></div>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps = async ({ preview = false }) => {
  const allPosts = await getAllPostsForHome(preview)

  return {
    props: { allPosts, preview },
    revalidate: 10,
  }
}
