import Head from 'next/head'
import { SITE_NAME } from '../components/shell/View'
import Landing from '../components/landing/Landing'

// The one-screen landing (P-ROB-44). It fills the viewport itself, so it skips View's padding.
export default function Index() {
  return (
    <>
      <Head>
        <title>{SITE_NAME}</title>
      </Head>
      <Landing />
    </>
  )
}
