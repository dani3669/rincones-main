import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import Image from "next/image";
import Link from "next/link";
import { useRouter } from 'next/router';
import { categories } from '../lib/api';
import { cx } from "./utils/all";

function getPosition(string, subString, index) {
  return string.split(subString, index).join(subString).length;
}
const filter = (post) => {
  const router = useRouter()
  if (post.node.categories ) {
    const res = post.node.categories.edges.filter(c => { return !categories.includes(c.node.name) })
    if (res.length > 0 && res && res[0].node.uri) {
      const res1 = res[0].node.uri.split('/')[4]
      const res2 = res[0].node.uri.split('/')[5]
      return `/${res1}/${res2}/${post.node.slug}`
    }
    else return `/posts/${post.node.slug}`
  }
  else return `/posts/${post.node.slug}`
}
export default function PostList({ post, aspect, preloadImage }) {
  function Date({ dateString, className }) {
    const date = parseISO(dateString)
    return <time className={className} dateTime={dateString}>{format(date, 'LLLL	d, yyyy', { locale: es })}</time>
  }
  return (
    <>
      <div className="cursor-pointer group">
        <div
          className={cx(
            "relative overflow-hidden transition-all bg-gray-100 rounded-md dark:bg-gray-800   hover:scale-105",
            aspect === "landscape" ? "aspect-video" : "aspect-square"
          )}>
          <Link href={filter(post)}>
            <a>
              <Image
                src={post.node.featuredImage?.node.sourceUrl}
                alt={"Thumbnail"}
                sizes="80vw"
                //sizes="(max-width: 640px) 90vw, 480px"
                layout="fill"
                objectFit="cover"
                priority={preloadImage ? true : false}
                className="transition-all"
              />

            </a>
          </Link>
        </div>
        <h2 className="mt-2 text-lg font-semibold tracking-normal text-brand-primary dark:text-white">
          <Link href={filter(post)}>
            <span
              style={{ color: "black" }}
              className="bg-gradient-to-r from-green-200 to-green-100 
          bg-[length:0px_10px]
          bg-left-bottom
          bg-no-repeat
          transition-[background-size]
          duration-500
          hover:bg-[length:100%_3px] group-hover:bg-[length:100%_10px]">
              {post.node.title}
            </span>
          </Link>
        </h2>

        <div className="hidden">
          {post.excerpt && (
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 line-clamp-3">
              <Link href={filter(post)}>
                {post.excerpt}
              </Link>
            </p>
          )}
        </div>
        <div className="flex items-center mt-3 space-x-3 text-gray-500 dark:text-gray-400">
          <Link href={`/authors/${post.node.author.node.databaseId}`}     >
            <a>
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0 w-5 h-5">
                  <Image
                    src={post.node.author.node.avatar.url}
                    objectFit="cover"
                    layout="fill"
                    alt={"teest"}
                    sizes="30px"
                    className="rounded-full"
                  />
                </div>
                <span className="text-sm">{post.node.author.node.firstName}</span>
              </div>
            </a></Link>
          <span className="text-xs text-gray-300 dark:text-gray-600">
            &bull;
          </span>
          <Date className="text-sm" dateString={post.node.date} />
        </div>
      </div>
    </>
  );
}


