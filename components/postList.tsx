import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import Image from "next/image";
import Link from "next/link";
import { DEFAULT_POST_COVER_SRC } from '../lib/default-post-image';
import { buildPostHref } from '../lib/post-paths';
import { cx } from "./utils/all";

function normalizeExcerpt(excerpt = "") {
  return String(excerpt)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export default function PostList({ post, aspect, preloadImage, variant = "default", showExcerpt = false }) {
  function Date({ dateString, className }) {
    const date = parseISO(dateString)
    return <time className={className} dateTime={dateString}>{format(date, 'LLLL	d, yyyy', { locale: es })}</time>
  }

  const excerpt = normalizeExcerpt(post?.node?.excerpt)
  const isFeatured = variant === "featured"
  const isSecondary = variant === "secondary"
  const postHref = buildPostHref(post)
  const postTitle = post.node.title || "Artículo"
  const thumbUrl = post.node.featuredImage?.node?.sourceUrl?.trim()
  const useThumbPlaceholder = !thumbUrl

  return (
    <article className="group relative">
      <div
        className={cx(
          /* overflow-hidden only on the media frame — not the whole card — so hover motion
             and large titles aren’t clipped at the top (see featured “Selección principal”). */
          "editorial-card relative rounded-[1.75rem] border border-stone-200/80 bg-white",
          isFeatured ? "p-3 md:p-4" : "p-3"
        )}
      >
        {/* One stretched link: whole card is clickable; content uses pointer-events-none so clicks reach the <a> */}
        <Link
          href={postHref}
          className="absolute inset-0 z-[1] rounded-[1.75rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          aria-label={`Ver artículo: ${postTitle}`}
        />
        <div className="relative z-[2] pointer-events-none">
          <div
            className={cx(
              "relative overflow-hidden rounded-[1.15rem] bg-stone-100",
              aspect === "landscape" ? "aspect-video" : "aspect-square"
            )}
          >
            {useThumbPlaceholder ? (
              // eslint-disable-next-line @next/next/no-img-element -- branded SVG fallback when WP has no featured image
              <img
                src={DEFAULT_POST_COVER_SRC}
                alt=""
                className="h-full w-full object-cover transition duration-500 ease-out group-hover:opacity-[0.98]"
                width={1200}
                height={1200}
                decoding="async"
              />
            ) : (
              <Image
                src={thumbUrl}
                alt={postTitle || "Thumbnail"}
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px"
                fill
                priority={preloadImage ? true : false}
                className="object-cover object-center transition duration-500 ease-out group-hover:opacity-[0.98]"
              />
            )}
          </div>

          <div className={cx("mt-4", isFeatured ? "md:mt-5" : "")}>
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
              <span>{isFeatured ? "Destacado" : isSecondary ? "Selección" : "Guía"}</span>
              <span className="h-px w-8 bg-stone-300"></span>
            </div>

            <h2
              className={cx(
                "mt-3 font-semibold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-emerald-800",
                /* leading-snug + padding avoids ascenders clipping with tight line-boxes on large type */
                isFeatured
                  ? "text-2xl leading-snug md:text-[1.75rem] md:leading-snug lg:text-[2rem]"
                  : "text-xl leading-snug"
              )}
            >
              {post.node.title}
            </h2>

            {showExcerpt && excerpt && (
              <p
                className={cx(
                  "mt-3 max-w-2xl text-sm leading-7 text-stone-600 transition-colors group-hover:text-slate-800",
                  isFeatured ? "md:text-base" : ""
                )}
              >
                {excerpt}
              </p>
            )}
          </div>

          <div className="mt-5 flex items-center gap-3 text-sm text-stone-500">
            <div className="flex items-center gap-2.5">
              <div className="relative h-6 w-6 flex-shrink-0 overflow-hidden rounded-full ring-1 ring-stone-200">
                <Image
                  src={post.node.author.node.avatar.url}
                  style={{ objectFit: "cover" }}
                  fill
                  alt={post.node.author.node.firstName || "Autor"}
                  sizes="30px"
                  className="rounded-full"
                />
              </div>
              <span className="font-medium text-stone-700">{post.node.author.node.firstName}</span>
            </div>
            <span className="text-xs text-stone-300">&bull;</span>
            <Date className="text-sm text-stone-500" dateString={post.node.date} />
          </div>
        </div>
      </div>
    </article>
  );
}


