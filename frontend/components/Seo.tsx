import Head from 'next/head'
import { useRouter } from 'next/router'
import { SITE_URL } from '../lib/contact'

export const SITE_NAME = 'Eriberto Lopez'
export const DEFAULT_DESCRIPTION = 'Software engineer, AI and cloud. I turn messy processes into systems that just work.'
export const DEFAULT_OG_IMAGE = '/og/home.png'

type Props = {
  /** Page title without the site name; omit (or pass SITE_NAME) for the bare site name. */
  title?: string
  description?: string
  /** Site-relative or absolute image URL. 1200x630 images get their size tags. */
  image?: string
  imageAlt?: string
  type?: 'website' | 'article' | 'profile'
  /** Site-relative path for the canonical and og:url; defaults to the current route. */
  path?: string
}

const absolute = (u: string) => (/^https?:\/\//.test(u) ? u : new URL(u, SITE_URL).toString())

/**
 * Title, description, canonical, Open Graph and Twitter tags for one page (ROB-158).
 * Every tag has a key, so the page's tags replace the site defaults rendered in _app.
 */
export default function Seo({ title, description = DEFAULT_DESCRIPTION, image = DEFAULT_OG_IMAGE, imageAlt, type = 'website', path }: Props) {
  const { asPath } = useRouter()
  const fullTitle = !title || title === SITE_NAME ? SITE_NAME : `${title} | ${SITE_NAME}`
  const url = absolute((path ?? asPath).split(/[?#]/)[0])
  const img = absolute(image)
  const sized = image.startsWith('/og/')
  return (
    <Head>
      <title key="title">{fullTitle}</title>
      <meta key="description" name="description" content={description} />
      <link key="canonical" rel="canonical" href={url} />
      <meta key="og:site_name" property="og:site_name" content={SITE_NAME} />
      <meta key="og:type" property="og:type" content={type} />
      <meta key="og:title" property="og:title" content={fullTitle} />
      <meta key="og:description" property="og:description" content={description} />
      <meta key="og:url" property="og:url" content={url} />
      <meta key="og:image" property="og:image" content={img} />
      {sized ? <meta key="og:image:width" property="og:image:width" content="1200" /> : null}
      {sized ? <meta key="og:image:height" property="og:image:height" content="630" /> : null}
      <meta key="og:image:alt" property="og:image:alt" content={imageAlt || fullTitle} />
      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta key="twitter:title" name="twitter:title" content={fullTitle} />
      <meta key="twitter:description" name="twitter:description" content={description} />
      <meta key="twitter:image" name="twitter:image" content={img} />
    </Head>
  )
}
