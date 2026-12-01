import type Author from './author'

type ProjectType = {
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
  gallery: string[]
  /** One-word tag on the Projects card, e.g. Painting or Photos. */
  tag?: string
  /** Short title for the card. Falls back to title. */
  cardTitle?: string
  /** Line under the card title. Falls back to the first sentence of the excerpt. */
  cardCaption?: string
  /** Web-sized cover for the card. */
  cardImage?: string
}

export default ProjectType