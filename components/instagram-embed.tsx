function getInstagramEmbedUrl(url: string) {
  const baseUrl = String(url || '').split('?')[0].replace(/\/+$/, '')
  if (!baseUrl) return ''
  // WP oEmbed iframes often use .../p/SHORTCODE/embed/ — avoid .../embed/embed
  if (/\/embed$/i.test(baseUrl)) return baseUrl
  return `${baseUrl}/embed`
}

export default function InstagramEmbed({ url, maxWidth = 345 }: { url: string; maxWidth?: number }) {
  const embedUrl = getInstagramEmbedUrl(url)

  if (!embedUrl) {
    return null
  }

  return (
    <div className="w-full" style={{ maxWidth }}>
      <iframe
        title="Instagram post"
        src={embedUrl}
        loading="lazy"
        className="w-full border-0 rounded-xl bg-white"
        style={{ minHeight: 650 }}
        allow="clipboard-write; encrypted-media; picture-in-picture; web-share"
      />
    </div>
  )
}
