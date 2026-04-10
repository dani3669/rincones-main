const wordpressApiUrl = process.env.WORDPRESS_API_URL || ''
const wordpressHostname = (() => {
  try {
    return new URL(wordpressApiUrl).hostname
  } catch {
    return ''
  }
})()

/**
 * Hostnames extra para `next/image` (imagen destacada, tarjetas). Picomatch, sin protocolo.
 * - EWWW ExactDN suele ser `*.exactdn.com` (ya incluido abajo).
 * - Bunny u otro CDN: añade en Cloudflare Pages → WORDPRESS_IMAGE_HOSTNAMES=cdn.tudominio.com,otro.host
 */
const extraImageHostPatterns = (process.env.WORDPRESS_IMAGE_HOSTNAMES || '')
  .split(/[\s,]+/)
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean)
  .map((hostname) => ({
    protocol: 'https',
    hostname,
  }))

/** @type {import('next').NextConfig} */
module.exports = {
  output: 'export',
  turbopack: {
    root: __dirname,
  },
  images: {
    loader: 'custom',
    loaderFile: './lib/exactdn-image-loader.js',
    /** Card / hub layouts rarely need >1200px logical width; keeps ExactDN ?w= requests sane */
    deviceSizes: [640, 750, 828, 1080, 1200, 1536],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512],
    qualities: [75, 80],
    remotePatterns: [
      ...(wordpressHostname
        ? [
            {
              protocol: 'https',
              hostname: wordpressHostname,
            },
          ]
        : []),
      /**
       * EWWW Image Optimizer — ExactDN reescribe URLs a un subdominio *.exactdn.com.
       * El HTML del post (`<img>`) no usa este allowlist; solo `next/image` (p. ej. CoverImage).
       */
      {
        protocol: 'https',
        hostname: '*.exactdn.com',
      },
      /** Imágenes insertadas desde Unsplash en WP (portada o bloques que usen next/image). */
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'plus.unsplash.com' },
      ...extraImageHostPatterns,
      {
        protocol: 'https',
        hostname: '0.gravatar.com',
      },
      {
        protocol: 'https',
        hostname: '1.gravatar.com',
      },
      {
        protocol: 'https',
        hostname: '2.gravatar.com',
      },
      {
        protocol: 'https',
        hostname: 'secure.gravatar.com',
      },
    ],
  },
}
