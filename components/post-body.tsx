import parse, { domToReact, Element } from "html-react-parser";
import InstagramEmbed from './instagram-embed';
import RmFacebookEmbed from './rm-facebook-embed';
import RmYouTubeEmbed from './rm-youtube-embed';
import TweetEmbed from './tweet-embed';
import { optimizeUnsplashSrc } from '../lib/optimize-remote-image-url';
import { rewriteBrokenPostHref, rewriteInternalLinksInPostHtml } from '../lib/internal-link-fixes';
import styles from './post-body.module.css';


let instagram = (url) => {
  return (<div style={{ display: "flex", width: "100%", justifyContent: "flex-end" }} >
    <div style={{
      position: "absolute", zIndex: 99, cursor: "pointer",
      height: "650px", color: "transparent",
    }}
    >
    </div>

    <div className="sm:w-9/12   sm:content-center xs:mr-6 ">
      <InstagramEmbed
        url={url}
        maxWidth={345}
      /></div ></div>)
}

// Semantic wrapper tags that should not affect layout — render as plain divs.
const WRAPPER_TAGS = new Set(['section', 'main', 'article', 'footer', 'header', 'aside'])

type EmbedUiLocale = 'en' | 'es'

function createReplace(compactImages: boolean, embedLocale: EmbedUiLocale = 'es') {
  const replace = (domNode: unknown) => {
    if (!(domNode instanceof Element)) return

    // Mapas: WP/GraphQL a veces quitan <iframe>; un div con data-rm-map (URL encodeURIComponent) siempre llega al HTML.
    const mapPayload = domNode.attribs?.['data-rm-map']
    if (domNode.name === 'div' && mapPayload) {
      let src = String(mapPayload).trim()
      try {
        if (!/^https?:\/\//i.test(src)) src = decodeURIComponent(src)
        else if (src.includes('%')) src = decodeURIComponent(src)
      } catch {
        return undefined
      }
      if (!/^https?:\/\//i.test(src)) return undefined
      const hAttr = domNode.attribs?.['data-rm-height']
      const mapHeight = Math.min(Math.max(parseInt(String(hAttr || '450'), 10) || 450, 200), 900)
      const heightPx = `${mapHeight}px`
      const mapTitle = embedLocale === 'en' ? 'Location on Google Maps' : 'Ubicación en Google Maps'
      return (
        <div className="my-8 w-full max-w-[600px] mx-auto overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
          <iframe
            title={mapTitle}
            src={src}
            width={600}
            height={mapHeight}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="block w-full max-w-full border-0"
            style={{ height: heightPx, minHeight: heightPx }}
          />
        </div>
      )
    }

    const rmYouTube = domNode.attribs?.['data-rm-youtube']
    if (domNode.name === 'div' && rmYouTube) {
      const u = String(rmYouTube).trim()
      if (u) return <RmYouTubeEmbed url={u} locale={embedLocale} />
    }

    const rmFacebook = domNode.attribs?.['data-rm-facebook']
    if (domNode.name === 'div' && rmFacebook) {
      const u = String(rmFacebook).trim()
      if (u) return <RmFacebookEmbed url={u} locale={embedLocale} />
    }

    if (domNode.attribs?.id === "instagram") {
      return instagram(domNode.attribs.url)
    }

    const tweetUrl =
      domNode.name === 'div' && domNode.attribs?.id === 'rm-tweet'
        ? domNode.attribs['data-url'] || domNode.attribs['data-href']
        : ''
    if (tweetUrl && /^https?:\/\/(twitter\.com|x\.com)\//i.test(String(tweetUrl))) {
      return <TweetEmbed url={String(tweetUrl).trim()} locale={embedLocale} />
    }

    /*
     * Render every <img> ourselves: we strip `class` from HTML for editor conflicts, which removes
     * wp-block-* markers — CSS alone cannot target WP wrappers reliably. Module classes + width 100%
     * beat leftover width/height attrs and table-based Gutenberg wrappers.
     */
    if (domNode.name === 'img') {
      const a = domNode.attribs || {}
      const src = optimizeUnsplashSrc(String(a.src || '').trim())
      if (!src) return undefined
      const w = a.width ? parseInt(String(a.width), 10) : 0
      const h = a.height ? parseInt(String(a.height), 10) : 0
      const aspectStyle =
        w > 0 && h > 0 ? { aspectRatio: `${w} / ${h}` } : undefined
      const imgClass = compactImages
        ? `${styles.proseImg} ${styles.proseImgCompact}`
        : styles.proseImg
      return (
        <img
          src={src}
          alt={a.alt ? String(a.alt) : ''}
          {...(a.srcset ? { srcSet: String(a.srcset) } : {})}
          {...(a.sizes ? { sizes: String(a.sizes) } : {})}
          loading={a.loading === 'eager' ? 'eager' : 'lazy'}
          decoding="async"
          className={imgClass}
          style={aspectStyle}
        />
      )
    }

    // Unwrap semantic HTML tags to plain divs so they don't cause
    // unexpected block formatting in the content column.
    if (WRAPPER_TAGS.has(domNode.name)) {
      return <div>{domToReact(domNode.children as any, { replace })}</div>
    }

    // h1 tags containing only an img are invalid HTML and break layout — hoist the img.
    if (domNode.name === 'h1' && domNode.children?.every((c: any) => c.name === 'img' || c.type === 'text')) {
      return <>{domToReact(domNode.children as any, { replace })}</>
    }

    if (domNode.name === 'a' && domNode.attribs?.href) {
      const next = rewriteBrokenPostHref(domNode.attribs.href)
      if (next) {
        const { href: _drop, ...rest } = domNode.attribs
        return (
          <a {...rest} href={next}>
            {domToReact(domNode.children as any, { replace })}
          </a>
        )
      }
    }
  }

  return replace
}

type PostBodyProps = {
  content: string
  /** Cap tall hero images (e.g. English guides from WP blocks). */
  compactImages?: boolean
  /** UI strings for social embeds and map iframes (English guides → `en`). */
  embedLocale?: EmbedUiLocale
}

/** Gutenberg Twitter/X embed: plain URL inside wp-block-embed__wrapper (before we strip classes). */
function wpTwitterFigureToRmTweet(html: string) {
  return html.replace(
    /<figure\b[^>]*\b(?:wp-block-embed-twitter|is-provider-twitter)\b[^>]*>[\s\S]*?<div\b[^>]*\bwp-block-embed__wrapper\b[^>]*>\s*(https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\/[^<\s]+)\s*<\/div>[\s\S]*?<\/figure>/gi,
    '<div id="rm-tweet" data-url="$1"></div>'
  )
}

/** Gutenberg Instagram embed: plain post/reel URL in wrapper → same markup as manual `<div id="instagram" url="...">`. */
function wpInstagramFigureToRmInstagram(html: string) {
  return html.replace(
    /<figure\b[^>]*\b(?:wp-block-embed-instagram|is-provider-instagram)\b[^>]*>[\s\S]*?<div\b[^>]*\bwp-block-embed__wrapper\b[^>]*>\s*(https?:\/\/(?:www\.)?(?:instagram\.com|instagr\.am)\/(?:p|reel|tv)\/[^<\s]+)\s*<\/div>[\s\S]*?<\/figure>/gi,
    '<div id="instagram" url="$1"></div>'
  )
}

/** Gutenberg YouTube: URL en wrapper → div consumido por RmYouTubeEmbed. */
function wpYouTubeFigureToRmYouTube(html: string) {
  return html.replace(
    /<figure\b[^>]*\b(?:wp-block-embed-youtube|is-provider-youtube)\b[^>]*>[\s\S]*?<div\b[^>]*\bwp-block-embed__wrapper\b[^>]*>\s*(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?[^\s<]+|youtu\.be\/[^\s<]+))\s*<\/div>[\s\S]*?<\/figure>/gi,
    '<div data-rm-youtube="$1"></div>'
  )
}

/** Gutenberg Facebook: URL en wrapper → RmFacebookEmbed. */
function wpFacebookFigureToRmFacebook(html: string) {
  return html.replace(
    /<figure\b[^>]*\b(?:wp-block-embed-facebook|is-provider-facebook)\b[^>]*>[\s\S]*?<div\b[^>]*\bwp-block-embed__wrapper\b[^>]*>\s*(https?:\/\/(?:www\.|m\.)?facebook\.com\/[^\s<]+)\s*<\/div>[\s\S]*?<\/figure>/gi,
    '<div data-rm-facebook="$1"></div>'
  )
}

/** iframe de embed de YouTube (oEmbed WP) → mismo reproductor React. */
function wpYouTubeIframeToRmYouTube(html: string) {
  return html.replace(
    /<iframe\b[^>]*\bsrc=["']https?:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})[^"']*["'][^>]*>\s*<\/iframe>/gi,
    '<div data-rm-youtube="https://www.youtube.com/watch?v=$1"></div>'
  )
}

/**
 * Ítem de lista cuyo único contenido es un enlace a YouTube (p. ej. fuentes) → reproductor dentro del li.
 */
function listItemYouTubeAnchorToEmbed(html: string) {
  return html.replace(
    /<li([^>]*)>\s*<a\s+[^>]*href=["'](https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?(?:[^"']*&)?v=[\w-]+|youtu\.be\/[\w-]+)(?:\?[^"']*)?)["'][^>]*>[\s\S]*?<\/a>\s*<\/li>/gi,
    '<li$1><div data-rm-youtube="$2"></div></li>'
  )
}

/** Ítem de lista solo con enlace a vídeo de Facebook. */
function listItemFacebookAnchorToEmbed(html: string) {
  return html.replace(
    /<li([^>]*)>\s*<a\s+[^>]*href=["'](https?:\/\/(?:www\.|m\.)?facebook\.com\/(?:[^"']+\/videos\/\d+|watch\?v=\d+)[^"']*)["'][^>]*>[\s\S]*?<\/a>\s*<\/li>/gi,
    '<li$1><div data-rm-facebook="$2"></div></li>'
  )
}

/** Párrafo que solo contiene un enlace a YouTube → bloque embed (evita párrafos “colgados”). */
function paragraphYouTubeAnchorToEmbed(html: string) {
  return html.replace(
    /<p([^>]*)>\s*<a\s+[^>]*href=["'](https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?(?:[^"']*&)?v=[\w-]+|youtu\.be\/[\w-]+)(?:\?[^"']*)?)["'][^>]*>[\s\S]*?<\/a>\s*<\/p>/gi,
    '<div data-rm-youtube="$2"></div>'
  )
}

/** Instagram oEmbed iframe (classes stripped later): keep video/reel playable via our embed component. */
function wpInstagramIframeToRmInstagram(html: string) {
  return html.replace(
    /<iframe\b[^>]*\bsrc=["'](https?:\/\/(?:www\.)?instagram\.com\/(?:p|reel|tv)\/[^"']*\/embed\/?(?:\?[^"']*)?)["'][^>]*>[\s\S]*?<\/iframe>/gi,
    (_full, src: string) => `<div id="instagram" url="${String(src).replace(/&amp;/g, '&')}"></div>`
  )
}

export default function PostBody({ content, compactImages = false, embedLocale = 'es' }: PostBodyProps) {
  const replace = createReplace(compactImages, embedLocale)

  const normalizedContent = rewriteInternalLinksInPostHtml(
    wpInstagramIframeToRmInstagram(
      wpInstagramFigureToRmInstagram(
        paragraphYouTubeAnchorToEmbed(
          listItemFacebookAnchorToEmbed(
            listItemYouTubeAnchorToEmbed(
              wpYouTubeIframeToRmYouTube(
                wpFacebookFigureToRmFacebook(
                  wpYouTubeFigureToRmYouTube(wpTwitterFigureToRmTweet(content || ''))
                )
              )
            )
          )
        )
      )
    )
  )
    // Strip all class/style attributes injected by external editors (e.g. Claude.ai)
    // to prevent their Tailwind/inline styles from conflicting with our CSS.
    .replace(/\s+class=["'][^"']*["']/gi, '')
    .replace(/\s+style=["'][^"']*["']/gi, '')
    // Some migrated posts contain empty h1 tags from markdown conversion.
    .replace(/<h1\b[^>]*>\s*<\/h1>/gi, '')
    // Remove broken/empty images (empty src, "()", or missing src) — better than showing broken icons.
    .replace(/<img\b[^>]*>/gi, (tag) => {
      if (!/\bsrc\s*=/i.test(tag)) return ''
      const m = tag.match(/\bsrc=["']([^"']*)["']/i)
      const src = m ? m[1].trim() : ''
      if (!src || src === '()' || src === '( )') return ''
      return tag
    })

  return (
    <>
  
    <div className="mx-auto w-full max-w-3xl text-left">
      <div
        className={`${styles.content}${compactImages ? ` ${styles.contentCompactImages} rm-wp-prose--compact` : ''}`}
      >
        {parse(normalizedContent, { replace })} </div>
      <div>
      
      </div>
    </div></>
  )
}
