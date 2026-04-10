import Image from "next/image";
import AuthorSocialLinks from './author-social-links';

export default function AuthorCard({ author }) {
    const social = author?.node?.seo?.social || {};
    return (
        <><div className="px-8 py-8 mt-3 text-gray-500 rounded-2xl bg-gray-50">
                <div className="flex flex-wrap items-start sm:space-x-6 sm:flex-nowrap">
                    <div className="flex xs:flex-col sm:flex-row"  >
                        <div
                            style={{ display: "flex", paddingRight: "1rem", flexDirection: "column" }}
                            className="shrink-0 items-center xs:pb-4 sm:items-start"
                        >
                            <div className="relative flex-shrink-0 w-24 h-24 mt-1 ">
                                <Image
                                    src={author.node.avatar.url}
                                    style={{ objectFit: "cover" }}
                                    alt={author.node.name}
                                    fill
                                    className="rounded-full" />
                            </div>
                            <AuthorSocialLinks social={social} iconSize={30} className="justify-center pt-2 sm:justify-start" />
                            <div>
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <div style={{ display: "flex" }} className="xs:justify-around sm:justify-start xs:pb-3 sm:pb-0">
                                <h4 className="text-lg font-medium text-gray-800">
                                    {` ${author.node.name} `}
                                </h4>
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
