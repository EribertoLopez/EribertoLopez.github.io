import Head from 'next/head'
import { SITE_NAME } from '../components/shell/View'
import Landing, { type Preview } from '../components/landing/Landing'
import { getAllPosts, getAllProjects } from '../lib/api'

// The one-screen landing (P-ROB-44). It fills the viewport itself, so it skips View's padding.
export default function Index({ previews }: { previews: Preview[] }) {
  return (
    <>
      <Head>
        <title>{SITE_NAME}</title>
      </Head>
      <Landing previews={previews} />
    </>
  )
}

const FIELDS = ['title', 'slug', 'date', 'coverImage', 'category', 'isPublished']
const published = (e: Record<string, unknown>) => e.isPublished === true && typeof e.coverImage === 'string'

// Two small previews on desktop: the newest published article and the newest published project.
export const getStaticProps = async () => {
  const post = getAllPosts(FIELDS).find(published)
  const project = getAllProjects(FIELDS).find(published)
  const previews: Preview[] = []
  if (post) {
    previews.push({
      tag: post.category === 'agentic-engineering' ? 'AI' : 'Writing',
      title: post.title,
      href: `/writing/${post.slug}`,
      cover: post.coverImage,
    })
  }
  if (project) {
    previews.push({ tag: 'Project', title: project.title, href: `/projects/${project.slug}`, cover: project.coverImage })
  }
  return { props: { previews } }
}
