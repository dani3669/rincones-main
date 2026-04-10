import type { EnGuidePost } from './en-guides-wp'
import { HOST_BYLINE_SOCIAL_ROWS, HOST_SOCIAL_DANIEL } from './host-authors-social'
import {
  ANALI_HOST_AVATAR_PATH,
  DANIEL_HOST_AVATAR_PATH,
  STAYWORK_ABOUT_URL,
} from './site-config'

/** Avatar URLs aligned with `lib/api.ts` split authors. */
const HOST_AVATARS = {
  daniel: DANIEL_HOST_AVATAR_PATH,
  anali: ANALI_HOST_AVATAR_PATH,
} as const

const DEFAULT_EN_BYLINE: NonNullable<EnGuidePost['byline']> = {
  namesLine: 'Daniel & Analí',
  bio: 'Hosts in Roma Norte and Narvarte since 2022, 280+ guests.',
  href: STAYWORK_ABOUT_URL,
  avatars: [
    { src: HOST_AVATARS.daniel, alt: 'Daniel' },
    { src: HOST_AVATARS.anali, alt: 'Analí' },
  ],
  schemaAuthors: [
    { name: 'Daniel Angel Fidel', url: STAYWORK_ABOUT_URL },
    { name: 'Analí', url: STAYWORK_ABOUT_URL },
  ],
  socialRows: HOST_BYLINE_SOCIAL_ROWS,
}

/**
 * Per-slug presentation + SEO fixes at build time (WP title/excerpt/author may be wrong or generic).
 * All English guides get the shared host byline card with Daniel and Analí social links.
 */
export function applyEnGuideDisplayOverrides(post: EnGuidePost): void {
  post.byline = { ...DEFAULT_EN_BYLINE }

  if (post.slug === 'roma-norte-vs-polanco-work-stay') {
    post.seoTitle =
      'Roma Norte vs Polanco: Best Area for a Work Stay in CDMX'
    post.seoDescription =
      'Debating Roma Norte vs Polanco for a work trip to Mexico City? Compare safety, costs, Wi-Fi, cafés, and vibe to choose the best area for your stay.'
  }

  if (post.slug === 'polanco-vs-condesa-vs-roma-norte') {
    post.seoTitle =
      'Polanco vs Condesa vs Roma Norte: Where to Stay in CDMX'
    post.seoDescription =
      'Polanco, Condesa, or Roma for CDMX? Compare vibe, cost, parks, and remote-work fit—we chose Roma. See why and book our loft on StayWork CDMX.'
  }

  if (post.slug === 'day-of-the-dead-2026-mexico-book-early-world-cup') {
    post.byline = {
      namesLine: 'Daniel Angel Fidel',
      bio: 'Host in Roma Norte since 2022; 280+ guests.',
      href: STAYWORK_ABOUT_URL,
      avatars: [{ src: HOST_AVATARS.daniel, alt: 'Daniel' }],
      schemaAuthors: [
        { name: 'Daniel Angel Fidel', url: STAYWORK_ABOUT_URL },
      ],
      socialRows: [{ name: 'Daniel Angel Fidel', social: HOST_SOCIAL_DANIEL }],
    }
  }

  if (post.slug !== 'airport-transportation-cdmx') return

  post.seoTitle =
    'Mexico City Airport Transportation 2026: Uber Ban, AICM Construction & What Actually Works'
  post.seoDescription =
    "Uber and Didi are banned at AICM since March 12, 2026. Here's how 280+ guests we've hosted in Roma Norte get from the airport to their apartment without overpaying."
}
