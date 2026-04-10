/**
 * WPGraphQL: Category.parent chain with slugs for EN hub + post href resolution.
 * Whitespace is insignificant to GraphQL; embed after other Category fields.
 */
export const WP_CATEGORY_PARENT_NODE_FIELDS = `
parent {
  node {
    name
    slug
    parent {
      node {
        name
        slug
        parent {
          node {
            name
            slug
            parent {
              node {
                name
                slug
              }
            }
          }
        }
      }
    }
  }
}
`
