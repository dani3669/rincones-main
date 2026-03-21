import parse from "html-react-parser";
import ErrorPage from 'next/error';
import { useRouter } from "next/router";
import { GetStaticProps } from "next/types";
import InstagramEmbed from 'react-instagram-embed';
import Container from "../../components/container";
import Layout from "../../components/layout";
import styles from '../../components/post-body.module.css';
import PostList from "../../components/postList";
import { getAllPostFromACategory, getAllPostsForHome, getPageByUrL } from "../../lib/api";

let instagram = (url) => {
    return (<div style={{ display: "flex", width: "100%", justifyContent: "flex-end" }} >
        <div style={{
            position: "absolute", zIndex: 99, cursor: "pointer",
            height: "650px", color: "transparent",
        }}
        >
        </div>
        <div className="sm:w-9/12   sm:content-center xs:mr-4 ">
            <InstagramEmbed
                url={url}
                clientAccessToken='1526275137799151|755dd65da31e117c38636fd324e79639'
                hideCaption={true}
                maxWidth={350}
                containerTagName='div'
                protocol=''
                injectScript
                onLoading={() => { }}
                onSuccess={() => { }}
                onFailure={() => { }} /></div ></div>)
}
const replace = (domNode) => {
    if (domNode.attribs && domNode.attribs.id === "instagram") {
        return instagram(domNode.attribs.url)
    }

}
export default function PostBody({ post, posts, preview }) {
    const router = useRouter()
    if (!post) {
        return <ErrorPage statusCode={404} />
    }
    let seoTest = ""
    let title = ""
    if (post?.seo) {
        seoTest = post?.seo.metaDesc
    }
    if (post?.seo) { title = post?.seo.twitterDescription !== "" ? post?.seo.twitterDescription : post.title }
    let slug = ""
    if (post?.slug) { slug = post.slug }

    return (
        <Layout preview={preview}>
            <Container>
                <div className="max-w-2xl mx-auto text-justify">
                    <div className={styles.content}>
                        {parse(post, { replace })} </div>
                </div>
                <div>
                    <div className="grid gap-10 mt-10 lg:gap-10 md:grid-cols-2 xl:grid-cols-3 ">
                        {posts.map(post => {
                            return (
                                <PostList
                                    key={post._id}
                                    post={post}
                                    aspect="landscape"
                                    preloadImage={true} />
                            );
                        })}
                    </div>
                </div>
            </Container>
        </Layout >
    )
}


export const getStaticProps: GetStaticProps = async ({
    params,
    preview = false,
    previewData,
}) => {
    const allPosts = await getAllPostFromACategory("cenotes")
    const data = await getPageByUrL("https://andormeda.online/index.php/cenotes/")
    const all = await getAllPostsForHome(false)
    console.log(all)
    const res = all?.edges.filter(c => {
        const res = c.node.categories.edges.filter(c => {
            return c.node.name === "cenotes"
        })
        return res.length > 0
    })

    return {
        props: {
            preview,
            post: data.nodeByUri.content,
            posts: res
        },
        revalidate: 10,
    }
}
