# Agent & collaborator guide — Rincones Mexicanos

Use this file as the **single onboarding source** for coding agents and developers. The human-oriented overview lives in [README.md](./README.md).

## What this project is

- **Rincones Mexicanos** (`rinconesmexicanos.mx`): bilingual travel and digital-nomad editorial site, statically generated.
- **WordPress** is the CMS: content is fetched at **build time** via **WPGraphQL** (`WORDPRESS_API_URL`).
- **StayWork CDMX** (`stayworkcdmx.com`): sister direct-booking brand (Lodgify). This repo links to it in content, nav, footer, JSON-LD, and LLM discovery files. **Lodgify custom HTML** is not built by Next; reference snippets live under [`lodgify/`](./lodgify/).

## Tech stack

| Layer | Choice |
|--------|--------|
| Framework | Next.js **16** (Pages Router), **static export** (`output: 'export'` → `out/`) |
| Language | TypeScript + React **19** |
| Social embeds | `react-social-media-embed` (X/Twitter via bundled `react-twitter-embed` + X `widgets.js`). `.npmrc` sets `legacy-peer-deps=true` because `react-twitter-embed` peers only list React ≤18. |
| Styling | Tailwind CSS **3** |
| CMS | WordPress + WPGraphQL |
| Hosting | Cloudflare Pages (`out` as publish directory) |
| Sitemaps | `next-sitemap` + post-build `scripts/generate-news-sitemap.mjs` |

## Repository map

```
pages/           # Routes (Pages Router). Key: en/[section]/[slug].tsx, posts/[slug].tsx, es/cenotes/...
components/      # UI: layout, post-body, seo-article-head, nav, footer, etc.
lib/             # Data + SEO helpers: api.ts, en-guides*.ts, post-paths.ts, json-ld/, site-config.ts
content/en/      # Source markdown + manifest.json for EN guides (published to WP via script)
content/es/      # ES cenote longform manifests / markdown where used
public/          # Static assets, _redirects, _headers, llms.txt, staywork-llms.txt, robots base
scripts/         # publish-en-guide.mjs, publish-es-post.mjs, generate-news-sitemap.mjs, CF sync
cloudflare/      # staywork-llms Worker (serves stayworkcdmx.com/llms.txt outside Lodgify)
lodgify/         # Copy-paste HTML fragments for StayWork Lodgify (not part of Next build)
wordpress-mu-plugins/  # Optional WP drop-ins (e.g. graphql-no-canonical-redirect.php for builds)
docs/            # e.g. CLOUDFLARE_PAGES.md
recovery/        # Legacy migration / Wayback assets — do not treat as active app code
```

## Commands (from package.json)

```bash
npm install          # Node >= 20.9
npm run dev          # next dev
npm run build        # next build + news sitemap + next-sitemap
npm run start        # next start (less used with static export)
npm run lint         # next lint
npm run wp:publish-en -- <slug>   # push EN guide from content/en to WordPress REST
npm run wp:reassign-daniel -- --dry-run   # WP REST: list posts that would switch author to Daniel (not Ana)
npm run wp:reassign-daniel -- --apply --create-daniel   # create Daniel if missing, then set author on all non-Ana posts
# For --apply, set WP_DANIEL_USER_ID (or WP_DANIEL_SLUG) in .env — email-only match can assign the wrong user. Re-run --apply to fix a bad bulk assign.
npm run wp:publish-es -- <slug>   # push ES cenote post(s) per manifest (multiple slugs OK)
npm run wp:publish-es-all         # push every entry in content/es/cenotes-posts-manifest.json
npm run cf:pages:sync             # sync Cloudflare Pages settings (see script)
```

**Note:** [README.md](./README.md) mentions `recover:*` npm scripts; those entries are **not** currently defined in `package.json`. The `recovery/` tree is archival.

## Environment variables

| Variable | Role |
|----------|------|
| `WORDPRESS_API_URL` | WPGraphQL endpoint (required for build unless `WORDPRESS_GRAPHQL_ENDPOINT` is set; Cloudflare **Production and Preview**) |
| `WORDPRESS_GRAPHQL_ENDPOINT` | Optional POST URL override when WP redirects GraphQL to a bad/unresolvable host or the public domain only serves static files (405) |
| `SITE_URL` | Canonical site origin for sitemaps (fallback: `CF_PAGES_URL` or `https://rinconesmexicanos.mx`) |
| `WORDPRESS_IMAGE_HOSTNAMES` | Optional comma/space-separated picomatch hostnames for `next/image` when media uses a CDN other than WP host or EWWW ExactDN (`*.exactdn.com` is already allowed in `next.config.js`) — set on Cloudflare Pages if featured images break |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GA_ID2` | Google Analytics (optional) |
| Local only for publish scripts | `WORDPRESS_REST_USER`, `WORDPRESS_APPLICATION_PASSWORD` (see README) |

Copy from `.env.example` to `.env` when present.

## Content and URL contracts

### English guides → `/en/{section}/{slug}`

1. WordPress post must have tag slug **`rincones-en`** (`lib/en-guides-wp.ts`: `EN_GUIDE_TAG_SLUG`).
2. Post must use a **category** slug **`cdmx-nomad`**, **`roma-norte`**, or **`roma-sur`** → becomes `{section}` in the URL.
3. Repo-side source: `content/en/<slug>.md` + entry in `content/en/manifest.json` (title, excerpt, section, tags).
4. Publish: `npm run wp:publish-en -- <slug>`, then **rebuild and deploy** so static HTML updates.

Canonical URLs for EN guides are **`/en/...`**, not `/posts/...`. Redirects for old `/posts/{slug}` live in `public/_redirects` (maintain when adding new EN slugs).

### Spanish cenotes and posts

- Regional cenote URLs under `/es/cenotes/{region}/{slug}` when WordPress categories match the expected parent/region structure (`lib/post-paths.ts`, `CENOTE_REGIONS`).
- **Cañón del Sumidero:** canonical on-site path is **`/es/cenotes/canon-sumidero-chiapas`** (dedicated page); `/posts/canon-sumidero-chiapas` → 301 (see README).
- Fallback listing/post routes use `/posts/[slug]` when categories do not map to a fancier path.

### Authors and display overrides

- `lib/api.ts`: fetches posts; assigns **split authors** (Daniel / Analí) for display and applies **`lib/post-display-overrides.ts`** for per-slug title/SEO tweaks.
- When changing how a specific post appears in cards or SERP snippets, check **overrides** before editing WordPress-only fields.

## SEO and schema (high level)

- **`components/seo-article-head.tsx`**: meta + JSON-LD for articles.
- **EN guides** use **`NewsArticle`** schema; Spanish cenotes/posts use **`Article`** (see page-level usage).
- **Publisher logo / org**: `lib/site-config.ts` (`PUBLISHER_LOGO_URL`).
- **Discover / News:** README section on `max-image-preview`, OG article tags, featured image width ≥ 1200px.
- **`pages/_document.tsx`**: site-wide JSON-LD including StayWork linkage; `link rel="alternate"` for `/llms.txt`.

## Build pipeline details

1. `next build` generates static `out/`.
2. `scripts/generate-news-sitemap.mjs` writes `out/news-sitemap.xml` (EN guides with `max(pub, modified)` within `NEWS_SITEMAP_MAX_AGE_DAYS`, default 14; was 48h-only and often empty).
3. `next-sitemap` generates `sitemap.xml` and `robots.txt` (`next-sitemap.config.js` references the news sitemap).

### Sitemap and canonical URLs

- Spanish cenote **articles** use canonical `https://rinconesmexicanos.mx/es/cenotes/{region}/{slug}` (see `pages/es/cenotes/[region]/[slug].tsx`).
- `public/_redirects` sends `/cenotes/{merida|valladolid|tulum|yucatan}/*` and many `/posts/*` to `/es/...` or `/en/...`. Those legacy paths are **excluded** from the main sitemap (`next-sitemap.config.js` `exclude` + `transform`) so Google gets one URL per piece of content, not 301 chains or duplicates.
- Residual edge case: some cenotes may still exist under two ES paths (e.g. flat `/es/cenotes/cenote-sol-y-luna` vs regional `/es/cenotes/tulum/cenote-sol-y-luna`); consolidate canonicals in pages when you can.

## Deploy and edge config

- **Build command:** `npm run build`. **Output directory:** `out`.
- Redirects: `public/_redirects`.
- Headers (e.g. `llms.txt` content-type): `public/_headers`.
- Details: [docs/CLOUDFLARE_PAGES.md](./docs/CLOUDFLARE_PAGES.md).

## StayWork / Lodgify / Workers (outside Next)

| Asset | Purpose |
|--------|---------|
| `public/staywork-llms.txt` | Mirror/discovery file; canonical cross-link from `public/llms.txt` |
| `cloudflare/staywork-llms/` | Worker to serve `stayworkcdmx.com/llms.txt` |
| `lodgify/stayworkcdmx-home-seo-blocks.html` | SEO-ready HTML fragments for Lodgify custom home (manual paste) |

## Conventions for agents

1. **Static export:** no SSR APIs, no `getServerSideProps` for dynamic server data. Data comes from WP at build time or from static files.
2. **Minimal diffs:** change only what the task requires; match existing patterns in nearby files.
3. **WordPress is source of truth for live HTML body** of posts; local `content/en/*.md` is the publishing workflow source of truth for EN guides before push.
4. After WP publish, **a new build/deploy is required** for users to see changes.
5. **Images:** `next.config.js` uses `images.unoptimized: true` and `remotePatterns` for the WP host and Gravatar.

## Quick “where do I edit?”

| Task | Likely files |
|------|----------------|
| New EN guide slug / metadata | `content/en/manifest.json`, `content/en/<slug>.md`, then WP publish script |
| URL or redirect for a post | `lib/post-paths.ts`, `public/_redirects` |
| Card title / author display override | `lib/post-display-overrides.ts`, `lib/api.ts` |
| Global nav / footer CTA | `components/site-nav.tsx`, `components/footer.tsx` |
| Site name, publisher schema, logo URL | `lib/site-config.ts`, `pages/_document.tsx` |
| Article head / schema | `components/seo-article-head.tsx`, `lib/json-ld/news-and-article.ts` |
| WPGraphQL queries | `lib/api.ts`, `lib/en-guides-wp.ts` |
| StayWork Lodgify landing copy | `lodgify/*.html` (manual deploy to Lodgify) |

## Verification before handing off

```bash
npm run lint
npm run build
```

Fix any new errors. If `WORDPRESS_API_URL` is missing locally, the build will fail at data fetch — use a real `.env` or CI secrets.

---

*Last updated to reflect the repo layout and `package.json` scripts as of the file’s creation. If you add scripts or change routing contracts, update this document in the same PR.*
