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
  // Old links to drafts have no page to land on, so only published posts get a redirect.
  const posts = getAllPosts(['slug', 'isPublished']).filter((p) => (p.isPublished as unknown) === true)
  return { paths: posts.map((p) => ({ params: { slug: p.slug } })), fallback: false }
}
