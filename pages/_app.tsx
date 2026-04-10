import { AppProps } from 'next/app'
import Script from 'next/script'
import * as gtag from '../lib/gtag'
import * as gtag2 from '../lib/gtag'

import '../styles/index.css'
function MyApp({ Component, pageProps }: AppProps) {
  return <>
    {/* Alt text helper: after full load so it is not on the LCP critical path */}
    <Script
      id="alttextai-ujs"
      strategy="lazyOnload"
      src="https://ujs.alttext.ai/alttextai-ujs.js?site-key=bdac6f403ef7f5ec"
    />
    {/* Global Site Tag (gtag.js) - Google Analytics */}
    <Script
      strategy="afterInteractive"
      src={`https://www.googletagmanager.com/gtag/js?id=${gtag.GA_TRACKING_ID}`}
    />

    <Script
      strategy="afterInteractive"
      src={`https://cdn.affiliatable.io/5670e55e4d3459091885818c74beba82.js`}
    />
    <Script
      id="gtag-init-primary"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${gtag.GA_TRACKING_ID}', {
          page_path: window.location.pathname,
        });
      `,
      }}
    />




    <Script type="text/javascript" src="https://s.skimresources.com/js/233769X1716421.skimlinks.js"></Script>
    <Script
      strategy="afterInteractive"
      src="https://widget.getyourguide.com/dist/pa.umd.production.min.js"
      data-gyg-partner-id="EL1XWTB"
    />
    <Script strategy="afterInteractive" src="https://travelpayouts.com/powered_by/powered_by.js" />
    <Script
      strategy="afterInteractive"
      src={`https://www.googletagmanager.com/gtag/js?id=${gtag2.GA_TRACKING_ID2}`}
    />

    <Script
      id="gtag-init-secondary"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${gtag2.GA_TRACKING_ID2}', {
          page_path: window.location.pathname,
        });
      `,
      }}
    />
    {/* X/Twitter widgets: load once site-wide so embedded tweets + video players can hydrate reliably */}
    <Script
      id="twitter-wjs"
      strategy="afterInteractive"
      src="https://platform.twitter.com/widgets.js"
    />
    <Component {...pageProps} />
  </>
}

export default MyApp
