import { SocialProfileJsonLd } from "next-seo";
import Image from "next/image";
import Link from "next/link";
import { SocialIcon } from 'react-social-icons';

export default function AuthorCard({ author }) {
    const imageProps = author?.image ? author.image : null;
    return (
        <><SocialProfileJsonLd
            type="Person"
            name={author.node.name}
            url={`http://rinconesmexicanos/authors/${author.node.databaseId}`}
            sameAs={[
                author.node.seo.social.linkedIn, author.node.seo.social.instagram, author.node.seo.social.facebook
            ]} /><div className="px-8 py-8 mt-3 text-gray-500 rounded-2xl bg-gray-50">
                <div className="flex flex-wrap items-start sm:space-x-6 sm:flex-nowrap">
                    <div className="flex xs:flex-col sm:flex-row"  >
                        <div style={{ display: "flex", paddingRight: "1rem", flexDirection: "column" }} className="xs:items-center xs:pb-4">
                            <div className="relative flex-shrink-0 w-24 h-24 mt-1 ">
                                <Link href={`/authors/${author.node.databaseId}`}>
                                    <a><Image
                                        src={author.node.avatar.url}
                                        objectFit="cover"
                                        alt={author.node.name}
                                        layout="fill"
                                        className="rounded-full" />
                                    </a>
                                </Link>
                            </div>
                            <div style={{ display: "flex", paddingTop: "0.5rem", paddingRight: "-0.5rem" }} >
                                <SocialIcon style={{ height: 30, width: 30 }} url={author.node.seo.social.facebook} />
                                <div style={{ marginLeft: ".5rem" }}></div>
                                <SocialIcon style={{ height: 30, width: 30 }} url={author.node.seo.social.instagram} />
                                <div style={{ marginLeft: ".5rem" }}></div>
                                <SocialIcon style={{ height: 30, width: 30 }} url={`https://twitter.com/` + author.node.seo.social.twitter} />
                            </div>
                            <div>
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <div style={{ display: "flex" }} className="xs:justify-around sm:justify-start xs:pb-3 sm:pb-0">
                                <Link href={`/authors/${author.node.databaseId}`}>
                                    <a>   <h4 className="text-lg font-medium text-gray-800">
                                        {` ${author.node.name} `}
                                    </h4></a></Link>
                            </div>
                            <div className="xs:text-center sm:text-left">
                                {author.node.description}
                            </div>
                        </div>
                    </div>
                </div>
            </div></>
    );
}
