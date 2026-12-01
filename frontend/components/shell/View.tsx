import { ReactNode } from 'react'
import Seo, { SITE_NAME } from '../Seo'

export { SITE_NAME }

type Props = {
  title: string
  description?: string
  image?: string
  type?: 'website' | 'article' | 'profile'
  children: ReactNode
  className?: string
}

/** Page wrapper: sets the title and link-preview tags (see Seo) and the view padding. */
export default function View({ title, description, image, type, children, className = '' }: Props) {
  return (
    <>
      <Seo title={title} description={description} image={image} type={type} />
      <div className={`px-4 pb-6 pt-4 lg:px-8 lg:pb-8 lg:pt-6 ${className}`}>{children}</div>
    </>
  )
}
