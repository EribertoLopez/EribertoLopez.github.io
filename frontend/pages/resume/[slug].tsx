import Redirect from '../../components/Redirect'
import { getAllResumes } from '../../lib/api'

// Old per-version résumé URLs (/resume/<slug>) now point at the single /resume view.
// The pages are still exported so existing links land on a redirect instead of a 404.
export default function ResumeVersionRedirect() {
  return <Redirect to="/resume" />
}

export async function getStaticProps() {
  return { props: {} }
}

export async function getStaticPaths() {
  return {
    paths: getAllResumes(['slug']).map((r) => ({ params: { slug: r.slug } })),
    fallback: false,
  }
}
