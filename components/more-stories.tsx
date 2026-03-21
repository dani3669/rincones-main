import PostList from './postList'

export default function MoreStories({ posts }) {
  return (
    <section>
      <div className="grid gap-10 mt-10 lg:gap-10 md:grid-cols-2 xl:grid-cols-3 ">
        {posts.map(( post ) => (
           <PostList
           key={post._id}
           post={post}
           aspect="portrait"
           preloadImage={true}
         />
        ))}
      </div>
    </section>
  )
}
