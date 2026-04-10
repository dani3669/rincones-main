import Footer from './footer'
import Meta from './meta'
import SiteNav from './site-nav'

export default function Layout({ preview, children }) {
  return (
    <>
      <Meta />
      <div className="min-h-screen">
        <SiteNav />
        <main>{children}</main>
      </div>
      <Footer />
    </>
  )
}
