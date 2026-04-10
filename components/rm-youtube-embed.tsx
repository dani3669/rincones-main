'use client'

import { YouTubeEmbed } from 'react-social-media-embed'

type EmbedUiLocale = 'en' | 'es'

/**
 * WordPress / HTML: <div data-rm-youtube="https://www.youtube.com/watch?v=..."></div>
 */
export default function RmYouTubeEmbed({ url, locale = 'es' }: { url: string; locale?: EmbedUiLocale }) {
  const u = String(url || '')
    .trim()
    .replace(/&amp;/g, '&')
  const openLink = locale === 'en' ? 'Open link' : 'Abrir enlace'
  const linkText = locale === 'en' ? 'Watch on YouTube' : 'Ver en YouTube'
  if (!/^https?:\/\/(?:www\.)?(?:youtube\.com\/|youtu\.be\/)/i.test(u)) {
    return (
      <p className="my-4 text-sm text-slate-600">
        <a href={u} target="_blank" rel="noopener noreferrer" className="underline">
          {openLink}
        </a>
      </p>
    )
  }

  return (
    <figure className="rm-youtube-root my-8 mx-auto w-full max-w-[640px]">
      <YouTubeEmbed
        url={u}
        width={640}
        height={360}
        linkText={linkText}
        youTubeProps={{ opts: { playerVars: { rel: 0 } } }}
      />
    </figure>
  )
}
