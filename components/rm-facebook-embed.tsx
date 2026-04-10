'use client'

import { FacebookEmbed } from 'react-social-media-embed'

type EmbedUiLocale = 'en' | 'es'

/**
 * WordPress / HTML: <div data-rm-facebook="https://www.facebook.com/.../videos/..."></div>
 */
export default function RmFacebookEmbed({ url, locale = 'es' }: { url: string; locale?: EmbedUiLocale }) {
  const u = String(url || '')
    .trim()
    .replace(/&amp;/g, '&')
  const openLink = locale === 'en' ? 'Open link' : 'Abrir enlace'
  const linkText = locale === 'en' ? 'Watch on Facebook' : 'Ver en Facebook'
  const caption =
    locale === 'en'
      ? 'If the video doesn’t play, your browser privacy settings or Meta scripts may be blocking it.'
      : 'Si no ves el vídeo, puede bloquearlo la privacidad del navegador o los scripts de Meta.'
  if (!/^https?:\/\/(?:www\.|m\.)?facebook\.com\//i.test(u)) {
    return (
      <p className="my-4 text-sm text-slate-600">
        <a href={u} target="_blank" rel="noopener noreferrer" className="underline">
          {openLink}
        </a>
      </p>
    )
  }

  return (
    <figure className="rm-facebook-root my-8 mx-auto w-full max-w-[560px]">
      <FacebookEmbed url={u} width={560} linkText={linkText} />
      <figcaption className="mt-2 text-center text-sm text-slate-500">{caption}</figcaption>
    </figure>
  )
}
