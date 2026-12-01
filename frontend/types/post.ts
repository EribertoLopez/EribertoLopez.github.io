import type Author from './author'

type PostType = {
  isPublished: boolean
  slug: string
  title: string
  date: string
  coverImage: string
  author: Author
  excerpt: string
  ogImage: {
    url: string
  }
  content: string
  category?: string
  /** Writing tag: AI, Build log, How I work or Personal. Required on published posts. */
  tag?: string
}

export default PostType
