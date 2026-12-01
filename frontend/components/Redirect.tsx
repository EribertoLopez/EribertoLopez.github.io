import { useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'

/**
 * Old-URL redirect for the static export (no server redirects on S3 + CloudFront).
 * The exported HTML carries a meta refresh and a canonical link, so it works without JavaScript;
 * with JavaScript the router replaces the URL straight away.
 */
export default function Redirect({ to }: { to: string }) {
  const router = useRouter()
  useEffect(() => {
    router.replace(to)
  }, [router, to])

  return (
    <>
      <Head>
        <title>Moved | Eriberto Lopez</title>
        <meta httpEquiv="refresh" content={`0; url=${to}`} />
        <link rel="canonical" href={`https://eribertolopez.com${to}`} />
        <meta name="robots" content="noindex" />
      </Head>
      <p className="p-6">
        This page has moved to{' '}
        <Link href={to} className="text-sea-text underline">
          {to}
        </Link>
        .
      </p>
    </>
  )
}
