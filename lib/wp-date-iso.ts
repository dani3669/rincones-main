/**
 * WordPress / WPGraphQL often returns `date` as full ISO or date-only.
 * schema.org and Open Graph expect ISO-8601 with timezone when possible.
 */
export function wpDateToIsoForSchema(raw: string | undefined): string | undefined {
  if (!raw) return undefined
  const s = String(raw).trim()
  if (s.includes('T')) return s
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s}T12:00:00-06:00`
  return s
}

export function pairPublishedModifiedForSchema(
  publishedRaw: string | undefined,
  modifiedRaw: string | undefined
): { published: string; modified: string } {
  const published = wpDateToIsoForSchema(publishedRaw) || '2024-01-01T12:00:00-06:00'
  const modified = wpDateToIsoForSchema(modifiedRaw || publishedRaw) || published
  return { published, modified }
}
