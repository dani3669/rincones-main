const API_URL = process.env.WORDPRESS_API_URL
export const categories = [ "cenotes", "belleza", "sin", "rincones"]
async function fetchAPI(query = '', { variables }: Record<string, any> = {}) {
  const headers = { 'Content-Type': 'application/json' }

  if (process.env.WORDPRESS_AUTH_REFRESH_TOKEN) {
    headers[
      'Authorization'
    ] = `Bearer ${process.env.WORDPRESS_AUTH_REFRESH_TOKEN}`
  }

  // WPGraphQL Plugin must be enabled
  const res = await fetch(API_URL, {
    headers,
    method: 'POST',
    body: JSON.stringify({
      query,
      variables,
    }),
  })

  const json = await res.json()
  if (json.errors) {
    console.error(json.errors)
    throw new Error('Failed to fetch API')
  }
  return json.data
}

export async function getPreviewPost(id, idType = 'DATABASE_ID') {
  const data = await fetchAPI(
    `
    query PreviewPost($id: ID!, $idType: PostIdType!) {
      post(id: $id, idType: $idType) {
        databaseId
        slug
        status
      }
    }`,
    {
      variables: { id, idType },
    }
  )
  return data.post
}
export async function getPageByUrL(uri) {
  const data = await fetchAPI(
    `
    query GetNodeByUri($uri: String = "${uri}" ) {
      nodeByUri(uri: $uri) {
        __typename
        ...ContentType
        ...Page
      }
    }
    
    fragment Page on Page {
      title
      content
      commentCount
      comments {
        nodes {
          id
          content
          date
          author {
            node {
              id
              name
              ... on User {
                avatar {
                  url
                }
              }
            }
          }
        }
      }
    }
    
    fragment ContentType on ContentType {
      name
      uri
      isFrontPage
      contentNodes {
        nodes {
          ...Post
        }
      }
    }
    
    fragment Post on Post {
      __typename
      id
      date
      uri
      content
      title
      ...Author
    }
    
    fragment Author on NodeWithAuthor {
      author {
        node {
          name
          avatar {
            url
          }
        }
      }
    }`,
    {
      variables: { uri },
    }
  )
  return data
}

export async function getAuthorPost(author) {
  const data = await fetchAPI(
    `
    query AllPosts($author: Int) {
      posts(where: {author: $author }) {
        edges {
          node {
            title
            excerpt
            slug
            date
            featuredImage {
              node {
                sourceUrl
              }
            }
            categories {
              edges {
                node {
                  name
                  parentId
                  slug
                  description
                  categoryId
                  isTermNode
                  isRestricted
                  termGroupId
                  termTaxonomyId
                  uri
                  id
                  isContentNode
                  parent {
                    node {
                      name
                    }
                  }
                }
                isPrimary
                cursor
              }
            }
            author {
              node {
                description
                name
                firstName
                lastName
                databaseId
                email
                seo {
                  social {
                    facebook
                    instagram
                    linkedIn
                    twitter
                  }
                }
                avatar {
                  url
                }
              }
            }
          }}
      }}
      `,
    {
      variables: { author },
    }
 
  )
  return data.posts
}

export async function getPageByUri() {
  const data = await fetchAPI(`
    {
      query {
        nodeByUri(uri: "https://andormeda.online/index.php/merida/") {
          __typename
          ...ContentType
          ...Page
        }
      }
      
      fragment Page on Page {
        title
        content
        commentCount
        comments {
          nodes {
            id
            content
            date
            author {
              node {
                id
                name
                ... on User {
                  avatar {
                    url
                  }
                }  
              }
            }
          }
        }
      }
      
      fragment ContentType on ContentType {
        name
        uri
        isFrontPage
        contentNodes {
          nodes {
            ...Post
          }
        }
      }
      
      fragment Post on Post {
        __typename
        id
        date
        uri
        content
        title
        ...Author
      }
      
      fragment Author on NodeWithAuthor {
        author {
          node {
            name
            avatar {
              url
            }
          }
        }
      }
    }
  `)
  return data?.posts
}


export async function getAllPostsWithSlug() {
  const data = await fetchAPI(`
    {
      posts(first: 10000) {
        edges {
          node {
            slug
          }
        }
      }
    }
  `)
  return data?.posts
}

export async function getAllPostFromACategory(categoryName: string) {
  const data = await fetchAPI(`
    {
      posts(first: 10000) {
        edges {
          node {
            slug
            categories {
              edges {
                node {
                  name
                  parentId
                  slug
                  description
                  categoryId
                  isTermNode
                  isRestricted
                  termGroupId
                  termTaxonomyId
                  uri
                  id
                  isContentNode
                  parent {
                    node {
                      name
                    }
                  }
                }
                isPrimary
                cursor
              }
            }
          }
        }
      }
    }
  `)
  const res = data?.posts.edges.filter(c => { 
      const res = c.node.categories.edges.filter(c => {
      return c.node.name === categoryName
    })
    return res.length > 0
  })
  return res.map(c =>{ return c.node.slug})
}

export async function getAllPostWithoutACategory() {
  const data = await fetchAPI(`
    {
      posts(first: 10000) {
        edges {
          node {
            slug
            categories {
              edges {
                node {
                  name
                  parentId
                  slug
                  description
                  categoryId
                  isTermNode
                  isRestricted
                  termGroupId
                  termTaxonomyId
                  uri
                  id
                  isContentNode
                  parent {
                    node {
                      name
                    }
                  }
                }
                isPrimary
                cursor
              }
            }
          }
        }
      }
    }
  `)
  const res = data?.posts.edges.filter(c => { 
      const res = c.node.categories.edges.filter(c => {
      return c.node.name === "sin"
    })
    return res.length > 0
  })
  return res.map(c =>{ return c.node.slug})
}

export async function getAllAuthorsHasPublishedPost() {
  const data = await fetchAPI(`
    
      query AllPosts {
        users(where: {hasPublishedPosts: POST}) {
          nodes {
            databaseId
          }
        }
      }
  `)
  const posts =  data?.users.nodes.filter(user => user.databaseId  > 1)
  return posts
}

export async function getAllPostsForHome(preview) {
  const data = await fetchAPI(
    `
    query AllPosts {
      posts(first: 1000, where: { orderby: { field: DATE, order: DESC } }) {
        edges {
          node {
            title
            excerpt
            slug
            date
            featuredImage {
              node {
                sourceUrl
              }
            }
            categories {
              edges {
                node {
                  name
                  parentId
                  slug
                  description
                  categoryId
                  isTermNode
                  isRestricted
                  termGroupId
                  termTaxonomyId
                  uri
                  id
                  isContentNode
                  parent {
                    node {
                      name
                    }
                  }
                }
                isPrimary
                cursor
              }
            } 
            author {
              node {
                databaseId
                description
                name
                firstName
                lastName
                email
                seo {
                  social {
                    facebook
                    instagram
                    linkedIn
                    twitter
                  }
                }
                avatar {
                  url
                }
              }
            }
          }
        }
      }
    }
  `,
    {
      variables: {
        onlyEnabled: !preview,
        preview,
      },
    }
  )
  return data?.posts
}

export async function getPostAndMorePosts(slug, preview, previewData) {
  const postPreview = preview && previewData?.post
  // The slug may be the id of an unpublished post
  const isId = Number.isInteger(Number(slug))
  const isSamePost = isId
    ? Number(slug) === postPreview.id
    : slug === postPreview.slug
  const isDraft = isSamePost && postPreview?.status === 'draft'
  const isRevision = isSamePost && postPreview?.status === 'publish'
  const data = await fetchAPI(
    `
    fragment AuthorFields on User {
      name
      firstName
      lastName
      databaseId
      email
      databaseId
      seo {
        social {
          facebook
          instagram
          linkedIn
          twitter
        }
      }
      avatar {
        url
      }
    }
    fragment PostFields on Post {
      title
      excerpt
      slug
      date
      featuredImage {
        node {
          sourceUrl
        }
      }
      seo {
      opengraphModifiedTime
      opengraphPublishedTime
      opengraphPublisher
      opengraphTitle
      opengraphSiteName
      opengraphType
      opengraphUrl
      readingTime
        metaDesc
        opengraphTitle
        twitterDescription
      }
      author {
        node {
          ...AuthorFields,description,databaseId
        }
      }
      categories {
        edges {
          node {
            name
            parentId
            slug
            description
            categoryId
            isTermNode
            isRestricted
            termGroupId
            termTaxonomyId
            uri
            id
            isContentNode
            parent {
              node {
                name
              }
            }
          }
          isPrimary
          cursor
        }
      } 
      tags {
        edges {
          node {
            name
          }
        }
      }
    }
    query PostBySlug($id: ID!, $idType: PostIdType!) {
      post(id: $id, idType: $idType) {
        ...PostFields
        content
        ${
          // Only some of the fields of a revision are considered as there are some inconsistencies
          isRevision
            ? `
        revisions(first: 1, where: { orderby: { field: MODIFIED, order: DESC } }) {
          edges {
            node {
              title
              excerpt
              content
              author {
                node {
                  ...AuthorFields,email,seo,databaseId {
                    social {
                      facebook
                      instagram
                      linkedIn
                      twitter
                    }
                  }
                }
              }
            }
          }
        }
        `
            : ''
        }
      }
      posts(first: 10, where: { orderby: { field: DATE, order: DESC } }) {
        edges {
          node {
            ...PostFields
          }
        }
      }
    }
  `,
    {
      variables: {
        id: isDraft ? postPreview.id : slug,
        idType: isDraft ? 'DATABASE_ID' : 'SLUG',
      },
    }
  )

  // Draft posts may not have an slug
  if (isDraft) data.post.slug = postPreview.id
  // Apply a revision (changes in a published post)
  if (isRevision && data.post.revisions) {
    const revision = data.post.revisions.edges[0]?.node

    if (revision) Object.assign(data.post, revision)
    delete data.post.revisions
  }

  // Filter out the main post
  data.posts.edges = data.posts.edges.filter(({ node }) => node.slug !== slug)
  // If there are still 3 posts, remove the last one
  if (data.posts.edges.length > 2) data.posts.edges.pop()

  return data
}
