import Link from 'next/link'
import Avatar from './avatar'
import CoverImage from './cover-image'
import Date from './date'
import { buildPostHref } from '../lib/post-paths'

export default function PostPreview({
  title,
  coverImage,
  date,
  excerpt,
  author,
  slug,
  categories,
}) {
  const href = buildPostHref({ slug, categories })

  return (
    <div>
      <div className="mb-5">
        {coverImage && (
          <CoverImage title={title} coverImage={coverImage} slug={slug} categories={categories} />
        )}
      </div>
      <h3 className="text-3xl mb-3 leading-snug">
        <Link href={href}>
          <span
            className="hover:underline"
            dangerouslySetInnerHTML={{ __html: title }}
          />
        </Link>
      </h3>
      <div className="text-lg mb-4">
        <Date dateString={date} />
      </div>
      <Avatar author={author} />
    </div>
  )
}
