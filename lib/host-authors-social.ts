import type { AuthorSocial } from './author-social'

/** Canonical social URLs for split-author cards (Spanish listings) and EN guide byline. */
export const HOST_SOCIAL_DANIEL: AuthorSocial = {
  instagram: 'https://www.instagram.com/afdanniel/',
  facebook: 'https://www.facebook.com/danniel.af.7/',
  linkedIn: 'https://www.linkedin.com/in/daniel-angel-fidel/?locale=en',
}

export const HOST_SOCIAL_ANALI: AuthorSocial = {
  instagram: 'https://www.instagram.com/ana_lopez8827/',
  facebook: 'https://www.facebook.com/profile.php?id=100087663895095',
  twitter: 'ana_lopez8827',
}

export const HOST_BYLINE_SOCIAL_ROWS: { name: string; social: AuthorSocial }[] = [
  { name: 'Daniel Angel Fidel', social: HOST_SOCIAL_DANIEL },
  { name: 'Analí', social: HOST_SOCIAL_ANALI },
]
