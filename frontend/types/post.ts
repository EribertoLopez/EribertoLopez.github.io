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
  /** Short title for the Writing card. Falls back to title. */
  cardTitle?: string
  /** Line under the card title. Falls back to the first sentence of the excerpt. */
  cardCaption?: string
  /** Web-sized cover for the card. Without one the card is a text-only tile. */
  cardImage?: string
}

export default PostType
