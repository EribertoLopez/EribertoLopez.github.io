import Redirect from '../../components/Redirect'
import { getAllPosts } from '../../lib/api'

// Old post URL: /latest/<slug> -> /writing/<slug>
export default function LatestPostRedirect({ slug }: { slug: string }) {
  return <Redirect to={`/writing/${slug}`} />
}

export async function getStaticProps({ params }: { params: { slug: string } }) {
  return { props: { slug: params.slug } }
}

export async function getStaticPaths() {
  return { paths: getAllPosts(['slug']).map((p) => ({ params: { slug: p.slug } })), fallback: false }
}
