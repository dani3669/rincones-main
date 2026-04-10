# Rincones Mexicanos

Sitio en Next.js conectado a WordPress (WPGraphQL), desplegado en Cloudflare Pages, con flujo de publicación desde WordPress hacia nuevos deploys.

**Agentes y colaboradores (inglés, mapa del repo y contratos WP/URL):** [AGENTS.md](./AGENTS.md).

## Stack

- Next.js (Pages Router) + TypeScript
- WordPress + WPGraphQL
- Cloudflare Pages
- `next-sitemap`

## Variables de entorno

Configura estas variables en local y en Cloudflare Pages:

```bash
WORDPRESS_API_URL=https://tu-wordpress/graphql/
SITE_URL=https://tu-dominio.com/
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_GA_ID2=

# Solo local: publicar artículos EN (REST API)
# WORDPRESS_REST_USER=
# WORDPRESS_APPLICATION_PASSWORD=
```

### Guías en inglés (`/en/...`)

El contenido de `/en/<sección>/<slug>` **sale de WordPress** en el build:

- En WP, cada guía debe tener la etiqueta **`rincones-en`** y una categoría cuya slug sea **`cdmx-nomad`** o **`roma-norte`** (define la sección en la URL del front).
- Markdown fuente en el repo: `content/en/<slug>.md` + metadatos en `content/en/manifest.json`.
- Publicar o actualizar en WP:

```bash
npm run wp:publish-en -- airport-transportation-cdmx
npm run wp:publish-en -- uber-vs-didi-cdmx
```

Luego `npm run build` / deploy para regenerar estáticos.

**Autor en WordPress (Daniel vs Ana):** para crear el usuario Daniel (si no existe) y ponerlo como autor de **todas las entradas cuyo autor no sea Ana** (`ana@rinconesmexicanos.mx` por defecto):

```bash
npm run wp:reassign-daniel -- --dry-run
npm run wp:reassign-daniel -- --apply --create-daniel
```

Requiere `WORDPRESS_REST_USER` + `WORDPRESS_APPLICATION_PASSWORD` en `.env` (usuario con permisos suficientes). Ver comentarios en `scripts/wp-reassign-post-authors.mjs`.

### Guías en español (cenotes / WP)

Algunas guías largas tienen Markdown en el repo y se publican por REST (categoría según `content/es/cenotes-posts-manifest.json`). Entradas del manifest: todas las guías `.md` en `content/es/cenotes/` excepto `_index.md` (índice editorial). Los slugs `guia-cenotes-merida` y `guia-cenotes-valladolid` evitan la URL duplicada `/es/cenotes/merida/merida` que resultaría si el slug de WP fuera igual al nombre de la región.

```bash
npm run wp:publish-es -- cenote-san-isidro
# Varios a la vez:
npm run wp:publish-es -- slug-uno slug-dos
# Todos los que estén en content/es/cenotes-posts-manifest.json:
npm run wp:publish-es-all
```

Después de publicar en WordPress, **vuelve a generar el sitio y desplegar** (`npm run build` + deploy a Cloudflare Pages). Si no, la URL pública seguirá mostrando el HTML de la última build.

## Desarrollo local

```bash
npm install
npm run dev
```

## Build de producción

```bash
npm run build
```

El script ejecuta:

1. `next build` (export estático → carpeta `out/`)
2. `node scripts/generate-news-sitemap.mjs` — `news-sitemap.xml` con guías EN (`rincones-en` + categoría sección) cuya fecha más reciente entre publicación y modificación cae en la ventana `NEWS_SITEMAP_MAX_AGE_DAYS` (por defecto **14 días**; Google suele citar ~2 días para News estricto — ajusta la variable si quieres)
3. `next-sitemap` — `sitemap.xml`, `robots.txt` (incluye el news sitemap en `additionalSitemaps`)

### Google News y Google Discover (implementado en el front)

- **`/about`**: página estática de transparencia (equipo, contacto, política editorial). Edita email/WhatsApp en `pages/about.tsx` si hace falta.
- **JSON-LD**: guías en **`/en/...`** → `NewsArticle`; posts en español (cenotes, `/posts/...`) → `Article`. Incluye `publisher`, `mainEntityOfPage`, autor con enlace a `/about`.
- **Meta**: `robots` incluye `max-image-preview:large` (Discover); Open Graph `article:*` y `og:type=article` en artículos.
- **Logo del publisher** en schema: `lib/site-config.ts` → `PUBLISHER_LOGO_URL` (sustituir por un PNG ≥600×60 px cuando tengas el logo final).
- **Imágenes**: Discover funciona mucho mejor con **imágenes destacadas ≥1200 px** de ancho en WordPress.

Publisher Center y Search Console siguen siendo pasos manuales en Google.

### Cloudflare Pages

Si el deploy falla, revisa que el comando de build sea **`npm run build`** (sin `next export`; en Next 16 ese comando ya no existe) y que el directorio de salida sea **`out`**. Detalle: [docs/CLOUDFLARE_PAGES.md](./docs/CLOUDFLARE_PAGES.md).

## AI Discovery Files

El sitio publica dos archivos de descubrimiento para LLMs en la raiz estatica:

- `/llms.txt`: resumen curado para sistemas de IA
- `/llms-full.txt`: contexto extendido

Ambos viven en `public/` y se sirven en produccion con headers definidos en `public/_headers` para que Cloudflare Pages responda con `Content-Type: text/markdown; charset=utf-8`.

Tambien se agrego un `<link rel="alternate" type="text/markdown" href="/llms.txt">` en `pages/_document.tsx` y una referencia en `public/robots.txt`.

## Relacion con StayWork CDMX

Rincones Mexicanos funciona como sitio editorial y de contenido para `stayworkcdmx.com`, la marca de hospedaje directo de Daniel y Analí enfocada en estancias amuebladas para digital nomads, remote workers y profesionales de salud en Roma Norte y Narvarte.

El texto de descubrimiento para StayWork en este repo está en `public/staywork-llms.txt` (y se enlaza desde `public/llms.txt`). Para fragmentos HTML de la home Lodgify, ver `lodgify/`. El Worker en `cloudflare/staywork-llms/` sirve `stayworkcdmx.com/llms.txt` fuera de Lodgify.

Tambien deje un Worker listo para desplegar en `cloudflare/staywork-llms/`, pensado para servir `stayworkcdmx.com/llms.txt` desde Cloudflare sin depender de Lodgify.

## Scripts de recuperación/migración

- `npm run recover:pages`: recupera HTML y `__NEXT_DATA__` desde el sitio público
- `npm run export:wxr`: genera XML de importación WordPress (WXR)
- `npm run recover:images`: intenta recuperar imágenes vía Wayback Machine

## Despliegue

- Repositorio remoto principal: GitLab
- Hosting: Cloudflare Pages
- Trigger opcional desde WordPress: deploy hook de Cloudflare
- Redirecciones legacy: `public/_redirects`

## Notas

- **Cañón del Sumidero:** URL canónica en el sitio Next: **`/es/cenotes/canon-sumidero-chiapas`** (contenido desde WordPress en build). **`/posts/canon-sumidero-chiapas`** redirige con 301. Los autores mostrados en tarjetas (Daniel / Analí) y títulos SEO refinados para slugs concretos se ajustan en `lib/api.ts` y `lib/post-display-overrides.ts` sin depender solo del HTML de WordPress.
- **Guías en inglés** (etiqueta `rincones-en` + categoría `cdmx-nomad` o `roma-norte`): la URL canónica en el sitio Next es **`/en/{sección}/{slug}`** (p. ej. `/en/roma-norte/coffee-shops-remote-work`). No se genera página duplicada en `/posts/…`; enlaces internos y el sitemap apuntan a `/en/…`, y en `public/_redirects` hay 301 desde `/posts/{slug}` hacia `/en/…` para enlaces viejos. Al añadir una guía EN nueva en WordPress, añade las mismas dos líneas de redirect en `_redirects` (con y sin `/` final).
- Si aparecen rutas con categorías incompletas, el frontend usa fallback automático a `/posts/<slug>`.
- El sitio está configurado como export estático; preview de WordPress quedó fuera del flujo actual.
- Si cambias el endpoint de WordPress, actualiza `WORDPRESS_API_URL` en Cloudflare Pages y vuelve a desplegar.
