import Redirect from '../../components/Redirect'
import { getPostsByCategory } from '../../lib/api'

// Old post URL: /ai/<slug> -> /writing/<slug>
export default function AIPostRedirect({ slug }: { slug: string }) {
  return <Redirect to={`/writing/${slug}`} />
}

export async function getStaticProps({ params }: { params: { slug: string } }) {
  return { props: { slug: params.slug } }
}

export async function getStaticPaths() {
  return { paths: getPostsByCategory('agentic-engineering', ['slug', 'isPublished'])
      .filter((p) => (p.isPublished as unknown) === true)
      .map((p) => ({ params: { slug: p.slug } })), fallback: false }
}
