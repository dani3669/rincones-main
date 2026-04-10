/**
 * Display titles for WordPress posts (build-time overrides).
 * Keeps SERP-friendly titles without editing WP for each change.
 * Keys = post slug from WordPress.
 */
export const POST_TITLE_OVERRIDES: Record<string, string> = {
  'canon-sumidero-chiapas':
    'Cañón del Sumidero en Chiapas: Guía Completa 2026 (Precios, Miradores y Recorrido en Lancha)',
  'cenote-zacil-ha':
    'Cenote Zacil Ha: Paraíso natural en Tulum | Guía de visita 2026',
  'cenote-choo-ha':
    'Cenote Choo Ha Cobá 2026: Todo lo que debes saber para visitarlo',
  'cenote-sac-actun':
    'Cenote Sac Actún Maya en Tulum, Quintana Roo | Cenotes Sac Actún 2026',
  'cenote-suytun':
    'Cenote Suytún: Guía de cenotes cerca de Valladolid Yucatán 2026',
  'cenote-cocalitos': 'Guía del cenote Cocalitos de Bacalar 2026',
  'cenote-sol-y-luna': 'Guía del cenote Sol y Luna Puerto Morelos 2026',
  'cenote-dos-ojos':
    'Cenote Dos Ojos, Tulum 2026: Guía completa (precios, snorkel, buceo y cómo llegar)',
  'cenote-ik-kil':
    'Cenote Ik-Kil: Mejor cenote cerca de Cancún — Yucatán 2026',
  'cenote-san-isidro':
    'Cenote San Isidro en Homún 2026: la mini Riviera Maya de Yucatán (guía, precios y cómo llegar)',
  'xochimilco-trajineras': 'Xochimilco trajineras: precios y descuento 2026',
  'playa-las-tortugas':
    'Playa Las Tortugas Nayarit: Guía playa tortugas México 2026',
}

export function applyPostDisplayOverrides(node: { slug?: string; title?: string } | null | undefined) {
  if (!node?.slug || !node.title) return
  const override = POST_TITLE_OVERRIDES[node.slug]
  if (override) node.title = override
}
