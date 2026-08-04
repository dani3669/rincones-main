/**
 * Etiquetas de noticias — módulo puro (seguro para bundle de cliente).
 * Sin imports de fs/path: solo tipos y constantes de presentación.
 */
export type NewsTag = 'destinos' | 'nomadas' | 'visas' | 'cultura' | 'alojamiento' | 'gastronomia'

export const NEWS_TAGS: NewsTag[] = [
  'destinos', 'nomadas', 'visas', 'cultura', 'alojamiento', 'gastronomia',
]

export const NEWS_TAG_LABEL: Record<NewsTag, string> = {
  destinos: 'Destinos',
  nomadas: 'Nómadas',
  visas: 'Visas',
  cultura: 'Cultura',
  alojamiento: 'Alojamiento',
  gastronomia: 'Gastronomía',
}
