/**
 * English hub routes live under `/en/…`. Used for nav + footer copy (Pages Router `asPath`).
 */
export function pathIsEnglish(asPath: string): boolean {
  const raw = String(asPath || '').split('?')[0].split('#')[0]
  const path = raw.replace(/\/+$/, '') || '/'
  return path === '/en' || path.startsWith('/en/')

}
