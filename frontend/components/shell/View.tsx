import { ReactNode } from 'react'
import Head from 'next/head'

export const SITE_NAME = 'Eriberto Lopez'

/** Page wrapper: sets document.title and the view padding. */
export default function View({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`
  return (
    <>
      <Head>
        <title>{fullTitle}</title>
      </Head>
      <div className={`px-4 pb-6 pt-4 lg:px-8 lg:pb-8 lg:pt-6 ${className}`}>{children}</div>
    </>
  )
}
