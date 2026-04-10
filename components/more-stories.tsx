import PostList from './postList'

type Props = {
  posts: any[]
  /** Visible heading for SEO/UX (related posts are chosen automatically in `getPostAndMorePosts`). */
  title?: string
  /** Short line under the title */
  intro?: string
}

export default function MoreStories({ posts, title, intro }: Props) {
  if (!posts?.length) return null

  return (
    <section className="mt-10" aria-labelledby={title ? 'related-posts-heading' : undefined}>
      {title ? (
        <div className="mb-8 border-b border-stone-200 pb-5">
          <h2
            id="related-posts-heading"
            className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl"
          >
            {title}
          </h2>
          {intro ? (
            <p className="mt-2 max-w-2xl text-sm leading-7 text-stone-600">{intro}</p>
          ) : null}
        </div>
      ) : null}
      <div className="grid gap-10 lg:gap-10 md:grid-cols-2 xl:grid-cols-3">
        {posts.map((post, i) => (
          <PostList
            key={post?.node?.slug ?? post?.cursor ?? `more-${i}`}
            post={post}
            aspect="portrait"
            preloadImage={true}
          />
        ))}
      </div>
    </section>
  )
}
