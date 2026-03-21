import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const WORKDIR = process.cwd();
const NEXT_DATA_DIR = path.join(WORKDIR, "recovery", "next-data");
const MANIFEST_FILE = path.join(WORKDIR, "recovery", "manifest.json");
const OUTPUT_DIR = path.join(WORKDIR, "recovery", "wp");
const OUTPUT_FILE = path.join(OUTPUT_DIR, "rincones-wp-import.xml");

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function cdata(value) {
  return `<![CDATA[${String(value).replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

function toRfc822(dateString) {
  const date = new Date(dateString || Date.now());
  return date.toUTCString();
}

function toWpDate(dateString) {
  if (!dateString) return "1970-01-01 00:00:00";
  return new Date(dateString).toISOString().slice(0, 19).replace("T", " ");
}

function normalizePost(node) {
  if (!node || !node.slug || !node.title) return null;
  const categories = (node.categories?.edges || [])
    .map((edge) => edge?.node)
    .filter(Boolean)
    .map((cat) => ({
      name: cat.name || "",
      slug: cat.slug || ""
    }));

  const tags = (node.tags?.edges || [])
    .map((edge) => edge?.node)
    .filter(Boolean)
    .map((tag) => ({
      name: tag.name || "",
      slug: tag.slug || ""
    }));

  const authorName =
    node.author?.node?.name ||
    [node.author?.node?.firstName, node.author?.node?.lastName]
      .filter(Boolean)
      .join(" ") ||
    "admin";

  return {
    slug: node.slug,
    title: node.title,
    content: node.content || "",
    excerpt: node.excerpt || "",
    date: node.date || null,
    authorName,
    featuredImage: node.featuredImage?.node?.sourceUrl || null,
    categories,
    tags
  };
}

async function getRecoveredPosts() {
  const files = await readdir(NEXT_DATA_DIR);
  const jsonFiles = files.filter((name) => name.endsWith(".json"));
  const postsBySlug = new Map();

  for (const fileName of jsonFiles) {
    const fullPath = path.join(NEXT_DATA_DIR, fileName);
    const raw = await readFile(fullPath, "utf8");
    const data = JSON.parse(raw);
    const pageProps = data?.props?.pageProps || {};

    const primaryPost = normalizePost(pageProps.post);
    if (primaryPost && !postsBySlug.has(primaryPost.slug)) {
      postsBySlug.set(primaryPost.slug, primaryPost);
    }

    for (const edge of pageProps.posts?.edges || []) {
      const listPost = normalizePost(edge?.node);
      if (listPost && !postsBySlug.has(listPost.slug)) {
        postsBySlug.set(listPost.slug, listPost);
      }
    }
  }

  return [...postsBySlug.values()];
}

function buildUrlResolver(manifestEntries) {
  return (slug) => {
    const byEnding = manifestEntries.find((entry) =>
      entry.originalUrl?.endsWith(`/${slug}`)
    );
    if (byEnding?.originalUrl) return byEnding.originalUrl;
    return `https://rinconesmexicanos.mx/posts/${slug}`;
  };
}

function buildAuthorsXml(posts) {
  const unique = [...new Set(posts.map((p) => p.authorName).filter(Boolean))];
  return unique
    .map((name) => {
      const login = name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "admin";

      return [
        "<wp:author>",
        `<wp:author_id>${xmlEscape(login)}</wp:author_id>`,
        `<wp:author_login>${cdata(login)}</wp:author_login>`,
        `<wp:author_email>${cdata("")}</wp:author_email>`,
        `<wp:author_display_name>${cdata(name)}</wp:author_display_name>`,
        `<wp:author_first_name>${cdata("")}</wp:author_first_name>`,
        `<wp:author_last_name>${cdata("")}</wp:author_last_name>`,
        "</wp:author>"
      ].join("");
    })
    .join("\n");
}

function buildItemsXml(posts, resolveUrl) {
  return posts
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
    .map((post) => {
      const postUrl = resolveUrl(post.slug);
      const categoriesXml = post.categories
        .map(
          (cat) =>
            `<category domain="category" nicename="${xmlEscape(cat.slug)}">${cdata(cat.name)}</category>`
        )
        .join("");
      const tagsXml = post.tags
        .map(
          (tag) =>
            `<category domain="post_tag" nicename="${xmlEscape(tag.slug)}">${cdata(tag.name)}</category>`
        )
        .join("");

      const thumbMeta = post.featuredImage
        ? [
            "<wp:postmeta>",
            "<wp:meta_key><![CDATA[_thumbnail_ext_url]]></wp:meta_key>",
            `<wp:meta_value>${cdata(post.featuredImage)}</wp:meta_value>`,
            "</wp:postmeta>"
          ].join("")
        : "";

      return [
        "<item>",
        `<title>${cdata(post.title)}</title>`,
        `<link>${xmlEscape(postUrl)}</link>`,
        `<pubDate>${xmlEscape(toRfc822(post.date))}</pubDate>`,
        `<dc:creator>${cdata(post.authorName)}</dc:creator>`,
        `<guid isPermaLink="false">${xmlEscape(postUrl)}</guid>`,
        `<description>${cdata("")}</description>`,
        `<content:encoded>${cdata(post.content)}</content:encoded>`,
        `<excerpt:encoded>${cdata(post.excerpt)}</excerpt:encoded>`,
        categoriesXml,
        tagsXml,
        `<wp:post_id>0</wp:post_id>`,
        `<wp:post_date>${xmlEscape(toWpDate(post.date))}</wp:post_date>`,
        `<wp:post_date_gmt>${xmlEscape(toWpDate(post.date))}</wp:post_date_gmt>`,
        `<wp:post_modified>${xmlEscape(toWpDate(post.date))}</wp:post_modified>`,
        `<wp:post_modified_gmt>${xmlEscape(toWpDate(post.date))}</wp:post_modified_gmt>`,
        `<wp:comment_status>closed</wp:comment_status>`,
        `<wp:ping_status>closed</wp:ping_status>`,
        `<wp:post_name>${xmlEscape(post.slug)}</wp:post_name>`,
        `<wp:status>publish</wp:status>`,
        `<wp:post_parent>0</wp:post_parent>`,
        `<wp:menu_order>0</wp:menu_order>`,
        `<wp:post_type>post</wp:post_type>`,
        `<wp:post_password>${cdata("")}</wp:post_password>`,
        `<wp:is_sticky>0</wp:is_sticky>`,
        thumbMeta,
        "</item>"
      ].join("");
    })
    .join("\n");
}

async function main() {
  const posts = await getRecoveredPosts();
  const manifest = JSON.parse(await readFile(MANIFEST_FILE, "utf8"));
  const resolveUrl = buildUrlResolver(manifest);

  await mkdir(OUTPUT_DIR, { recursive: true });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8" ?>',
    '<rss version="2.0"',
    '  xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"',
    '  xmlns:content="http://purl.org/rss/1.0/modules/content/"',
    '  xmlns:wfw="http://wellformedweb.org/CommentAPI/"',
    '  xmlns:dc="http://purl.org/dc/elements/1.1/"',
    '  xmlns:wp="http://wordpress.org/export/1.2/">',
    "<channel>",
    "<title>Rincones Mexicanos</title>",
    "<link>https://rinconesmexicanos.mx</link>",
    "<description>Recovery export</description>",
    "<pubDate>" + toRfc822(Date.now()) + "</pubDate>",
    "<language>es-MX</language>",
    "<wp:wxr_version>1.2</wp:wxr_version>",
    "<wp:base_site_url>https://rinconesmexicanos.mx</wp:base_site_url>",
    "<wp:base_blog_url>https://rinconesmexicanos.mx</wp:base_blog_url>",
    buildAuthorsXml(posts),
    buildItemsXml(posts, resolveUrl),
    "</channel>",
    "</rss>"
  ].join("\n");

  await writeFile(OUTPUT_FILE, xml, "utf8");

  console.log(`WXR ready: ${path.relative(WORKDIR, OUTPUT_FILE)}`);
  console.log(`Posts exported: ${posts.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
