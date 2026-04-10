import { SocialIcon } from 'react-social-icons'
import { authorSocialProfileUrls, type AuthorSocial } from '../lib/author-social'
import { cx } from './utils/all'

type Props = {
  social: AuthorSocial | undefined | null
  className?: string
  iconSize?: number
}

/**
 * Renders author social icons. Use inside cards with `pointer-events-none` parents — this sets
 * `pointer-events-auto` on the row so links remain clickable.
 */
export default function AuthorSocialLinks({ social, className, iconSize = 22 }: Props) {
  const urls = authorSocialProfileUrls(social)
  if (urls.length === 0) return null

  return (
    <div
      className={cx('flex flex-nowrap items-center gap-2', className)}
      style={{ pointerEvents: 'auto' }}
      aria-label="Redes del autor"
    >
      {urls.map((url) => (
        <SocialIcon
          key={url}
          url={url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ height: iconSize, width: iconSize }}
          className="!rounded-md opacity-90 transition-opacity hover:opacity-100"
        />
      ))}
    </div>
  )
}
