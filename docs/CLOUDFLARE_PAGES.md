# Cloudflare Pages (build que funciona con Next.js 16)

## Si ves Node 14 y el error `Unexpected token '??='`

Eso indica el **build image v1** (muy antiguo: Node 14, Python 2.7). **Next.js 16 no es compatible con Node 14.**

Haz **una o más** de estas (recomendado: todas):

1. En Cloudflare: **Workers & Pages → tu proyecto → Settings → Builds & deployments** y cambia el **build image** a **v3** (o al menos v2), si la opción está disponible.
2. Añade variable de entorno en el proyecto Pages (Production y Preview): **`NODE_VERSION`** = `22`.
3. Este repo incluye **`.nvmrc`** y **`.node-version`** con `22` para que el instalador de Pages use Node 22 cuando el image lo permita.

Sin Node 20+, el build fallará aunque el comando sea correcto.

---

Este proyecto usa **`output: 'export'`** en `next.config.js`. El export estático ocurre **dentro de `next build`**; no hace falta (ni es posible) ejecutar `next export`.

## Ajustes obligatorios en el dashboard

En **Workers & Pages → tu proyecto → Settings → Builds & deployments**:

| Campo | Valor |
|--------|--------|
| **Build command** | `npm run build` |
| **Build output directory** | `out` |
| **Root directory** | `/` (o la carpeta del repo si no es la raíz) |

### No uses estos comandos en el build

- **`next export`** — eliminado en Next.js 13+. Si aparece en el comando de build, el deploy **fallará** con: *"`next export` has been removed..."*.
- Cualquier paso extra que no exista en el repo (por ejemplo herramientas tipo `nexered` no instaladas) hará fallar el build con `command not found`.

El script correcto ya está en `package.json` (no acortes el comando en Pages):

```json
"build": "next build && node scripts/generate-news-sitemap.mjs && next-sitemap && node scripts/append-news-to-sitemap-index.mjs"
```

Si solo ejecutas `next build && next-sitemap`, **no** se genera `news-sitemap.xml` y el índice puede quedar desalineado con `robots.txt`. Usa siempre **`npm run build`**.

## Aplicar 1, 2 y 3 desde tu terminal (API)

El asistente en Cursor **no tiene acceso** a tu cuenta de Cloudflare (no recibe tu API token). Puedes aplicar el mismo resultado que en el dashboard con:

```bash
export CLOUDFLARE_API_TOKEN="..."   # Token con permiso Pages → Edit
export CLOUDFLARE_ACCOUNT_ID="..." # Dashboard → zona → Account ID
export CF_PAGES_PROJECT_NAME="..."  # Nombre exacto del proyecto en Workers & Pages

# Opcional: tomar WORDPRESS_API_URL y SITE_URL desde .env
npm run cf:pages:sync -- --from-dotenv
```

O sin `.env`:

```bash
export WORDPRESS_API_URL="https://tu-wordpress/graphql"
export SITE_URL="https://rinconesmexicanos.mx"
npm run cf:pages:sync
```

Solo comando de build y carpeta `out` (sin tocar variables):

```bash
npm run cf:pages:sync -- --build-only
```

Vista previa del JSON que se enviaría: `npm run cf:pages:sync:dry -- --from-dotenv`

Variables de ejemplo: [.env.example](../.env.example).

## Variables de entorno (Production y Preview)

En **Settings → Environment variables**, define al menos:

| Variable | Uso |
|----------|-----|
| `WORDPRESS_API_URL` | URL del endpoint WPGraphQL (obligatoria para generar páginas con datos) |
| `SITE_URL` | URL canónica del sitio (sitemap / SEO). Si no está, en Pages se puede usar `CF_PAGES_URL` (inyectada por Cloudflare) como respaldo en `next-sitemap.config.js`. |

Opcionales: `WORDPRESS_AUTH_REFRESH_TOKEN`, `NEXT_PUBLIC_GA_ID`, etc. (ver `README.md`).

### Error: `WORDPRESS_API_URL is not set` durante el build

El sitio genera páginas estáticas leyendo WordPress en **build time**. Sin esta variable, `next build` falla al recolectar datos (p. ej. `/cenotes/merida/[slug]`).

1. **Workers & Pages** → tu proyecto → **Settings** → **Environment variables**.
2. Crea **`WORDPRESS_API_URL`** con la URL completa del endpoint GraphQL (ej. `https://tudominio.com/graphql`).
3. **Importante:** en Cloudflare, las variables pueden definirse por entorno. Añade la misma variable en **Production** y en **Preview** (pestañas o checkbox “Apply to Preview” / entorno Preview). Si solo está en Production, los deploys de **Preview** fallarán así.
4. Vuelve a lanzar el deploy.

**Comando de build:** usa **`npm run build`** (no solo `npx next build`) para que también corra `next-sitemap` como en `package.json`.

## Rama de producción

Cloudflare construye desde la rama que definas como producción (p. ej. `main`). Asegúrate de que los cambios estén en esa rama.

### Conflicto `main` vs `master` (Preview en rojo / “No deployment available”)

Si en el dashboard ves **Production** en `main` ✅ pero otra fila de **Preview** en `master` ⚠️, Cloudflare está construyendo **cada rama** que exista en el repo. No es un bug: solo significa que **sigue existiendo la rama `master` en Git** (o que alguien empujó ahí) y ese build falló o no hay artefacto.

**Qué hacer (elige una estrategia y sé consistente):**

1. **Usar solo `main`**
   - En GitHub/GitLab: **Settings → Default branch** → `main`.
   - Fusiona en `main` cualquier commit que solo esté en `master`, luego borra la rama remota:
     - `git checkout main && git pull`
     - `git merge master` (si hace falta)
     - `git push origin --delete master`
   - A partir de ahí: **solo** `git push origin main`. Los previews serán de *otras* ramas de feature, no de `master`.

2. **Cloudflare**
   - **Workers & Pages → tu proyecto → Settings → Builds & deployments → Production branch** = `main` (como ya tienes).
   - Revisa **Deploy hooks** (si usas): que disparen sobre `main`, no sobre `master`.

3. **Equipo / CI**
   - Documenta: “rama oficial = `main`”. Evita crear o pushear a `master`.

Después de borrar `master` en el remoto, dejarán de aparecer builds nuevos para esa rama (el historial viejo en el dashboard puede seguir visible un tiempo).

## Referencia oficial

- [Next.js — Static HTML Export](https://nextjs.org/docs/app/building-your-application/deploying/static-exports) (también aplica al Pages Router con `output: 'export'`)
- [Cloudflare — Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) (preset *Next.js Static HTML Export*: salida `out`)
