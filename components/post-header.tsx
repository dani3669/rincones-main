import Avatar from './avatar'
import CoverImage from './cover-image'
import Date from './date'
import PostTitle from './post-title'

type PostHeaderProps = {
  title: string
  coverImage?: {
    node?: { sourceUrl?: string }
  } | null
  /** Primera imagen del HTML si no hay destacada en WordPress */
  fallbackImageUrl?: string | null
  date: string
  author?: unknown
  categories?: unknown
  /** English hub posts (tag rincones-en) — date line + alt text in English */
  locale?: 'es' | 'en'
}

export default function PostHeader({
  title,
  coverImage,
  fallbackImageUrl,
  date,
  author,
  categories,
  locale = 'es',
}: PostHeaderProps) {
  const isEn = locale === 'en'

  return (
    <>
      <PostTitle>{title}</PostTitle>
      <div className="hidden md:block md:mb-12">
        <Avatar author={author} />
      </div>
      <div className="mb-6 flex justify-center sm:mx-0 md:mb-8">
        <CoverImage
          title={title}
          coverImage={coverImage}
          fallbackImageUrl={fallbackImageUrl}
          locale={locale}
        />
      </div>
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 text-lg text-stone-700">
          {isEn ? 'Published on ' : 'Publicado el '}
          <Date dateString={date} locale={locale} />
        </div>
      </div>
    </>
  )
}
