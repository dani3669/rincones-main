'use client'

import { TwitterTweetEmbed } from 'react-twitter-embed'

export type TweetEmbedLocale = 'en' | 'es'

const copy = {
  en: {
    openLink: 'Open link',
    viewOnX: 'View on X',
    cta: 'Watch video / view post on X',
    loading: 'Loading X post…',
    openIfMissing: 'If it doesn’t appear, open in X',
    caption:
      'If the player doesn’t load, it’s often an ad blocker or X’s third-party script policy.',
  },
  es: {
    openLink: 'Abrir enlace',
    viewOnX: 'Ver en X',
    cta: 'Ver vídeo / publicación en X',
    loading: 'Cargando publicación de X…',
    openIfMissing: 'Si no aparece, abre en X',
    caption:
      'Si no ves el reproductor, suele ser un bloqueador de anuncios o políticas de X sobre scripts de terceros.',
  },
} as const

/**
 * X post embed via official widgets.js (loaded globally in pages/_app.tsx).
 * Uses TwitterTweetEmbed directly — avoids react-social-media-embed’s overflow:hidden wrapper
 * that was clipping the video player on some layouts.
 *
 * WordPress: <div id="rm-tweet" data-url="https://x.com/user/status/123"></div>
 */
export default function TweetEmbed({ url, locale = 'es' }: { url: string; locale?: TweetEmbedLocale }) {
  const href = String(url || '').trim().split('?')[0] || url
  const t = copy[locale]

  if (!/^https?:\/\/(twitter\.com|x\.com)\//i.test(href)) {
    return (
      <p className="my-4 text-sm text-slate-600">
        <a href={href} target="_blank" rel="noopener noreferrer" className="underline">
          {t.openLink}
        </a>
      </p>
    )
  }

  const idMatch = href.match(/\/status\/(\d+)/)
  if (!idMatch) {
    return (
      <p className="my-4 text-sm text-slate-600">
        <a href={href} target="_blank" rel="noopener noreferrer" className="underline">
          {t.viewOnX}
        </a>
      </p>
    )
  }

  const tweetId = idMatch[1]

  return (
    <figure className="rm-tweet-root my-8 mx-auto w-full max-w-[550px]">
      <p className="mb-3 text-center">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-full bg-black px-4 py-2 text-sm font-medium text-white no-underline hover:bg-zinc-800"
        >
          {t.cta}
        </a>
      </p>
      <div className="min-h-[320px] w-full overflow-visible">
        <TwitterTweetEmbed
          tweetId={tweetId}
          options={{
            theme: 'light',
            align: 'center',
            width: 550,
            dnt: true,
            lang: locale === 'en' ? 'en' : 'es',
          }}
          placeholder={
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
              {t.loading}
              <br />
              <a href={href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block underline">
                {t.openIfMissing}
              </a>
            </div>
          }
        />
      </div>
      <figcaption className="mt-2 text-center text-sm text-slate-500">{t.caption}</figcaption>
    </figure>
  )
}
