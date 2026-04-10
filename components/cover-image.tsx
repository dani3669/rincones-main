import Image from 'next/image'
import Link from 'next/link'
import { DEFAULT_POST_COVER_SRC } from '../lib/default-post-image'
import { buildPostHref } from '../lib/post-paths'
import { normalizeRinconesAssetUrl } from '../lib/wp-origin-normalize'

interface Props {
  title: string
  coverImage?: {
    node?: {
      sourceUrl?: string
    }
  } | null
  /** Si no hay imagen destacada en WP, p. ej. primera <img> del contenido (lib/first-content-image). */
  fallbackImageUrl?: string | null
  slug?: string
  categories?: {
    edges?: Array<{ node?: { slug?: string } }>
  }
  locale?: 'es' | 'en'
}

/**
 * Featured image from WordPress — fixed aspect container + object-cover
 * so tall/square uploads don’t break layout (avoids old aspect-square + wrong dims).
 */
export default function CoverImage({
  title,
  coverImage,
  fallbackImageUrl,
  slug,
  categories,
  locale = 'es',
}: Props) {
  const rawUrl =
    normalizeRinconesAssetUrl(coverImage?.node?.sourceUrl?.trim()) ||
    normalizeRinconesAssetUrl(fallbackImageUrl?.trim()) ||
    ''
  const useFallback = !rawUrl
  const url = rawUrl || DEFAULT_POST_COVER_SRC

  const isPostHero = !slug
  const href = slug ? buildPostHref({ slug, categories }) : ''
  const plainTitle = title.replace(/<[^>]+>/g, '')
  const alt =
    locale === 'en' ? `Featured image: ${plainTitle}` : `Imagen destacada: ${plainTitle}`

  /**
   * Post hero: cap height so WP portraits / huge assets never fill the viewport.
   * (aspect-video alone made very wide containers extremely tall.)
   */
  const heroShell =
    'relative mx-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-stone-200 shadow-sm ring-1 ring-stone-200/80 h-[min(36vh,340px)] sm:h-[min(40vh,400px)] md:h-[min(42vh,440px)]'
  const cardShell =
    'relative mx-auto aspect-video w-full overflow-hidden rounded-xl bg-stone-200 ring-1 ring-stone-200/60 max-h-56 sm:max-h-64'

  const figure = (
    <figure className={isPostHero ? heroShell : cardShell}>
      {useFallback ? (
        // eslint-disable-next-line @next/next/no-img-element -- local SVG placeholder; avoids Image SVG config
        <img
          src={url}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover object-center"
          width={1200}
          height={630}
          decoding="async"
        />
      ) : (
        <Image
          src={url}
          alt={alt}
          fill
          className="object-cover object-center"
          sizes={
            isPostHero
              ? '(max-width: 768px) 100vw, (max-width: 1152px) 90vw, 768px'
              : '(max-width: 768px) 100vw, (max-width: 1152px) 50vw, 400px'
          }
          priority={isPostHero}
        />
      )}
    </figure>
  )

  return (
    <div className="w-full sm:mx-0">
      {href ? (
        <Link href={href} aria-label={title.replace(/<[^>]+>/g, '')} className="block">
          <span className="block transition-transform duration-300 hover:opacity-[0.98] md:hover:scale-[1.01]">
            {figure}
          </span>
        </Link>
      ) : (
        figure
      )}
    </div>
  )
}
