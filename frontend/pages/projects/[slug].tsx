import ErrorPage from 'next/error'
import Head from 'next/head'
import Article from '../../components/Article'
import Gallery from '../../components/gallery'
import { getAllProjects, getProjectBySlug } from '../../lib/api'
import markdownToHtml from '../../lib/markdownToHtml'
import type ProjectType from '../../types/project'

export default function ProjectPage({ post }: { post: ProjectType }) {
  if (!post?.slug) return <ErrorPage statusCode={404} />
  return (
    <>
      {post.ogImage?.url ? (
        <Head>
          <meta property="og:image" content={post.ogImage.url} />
        </Head>
      ) : null}
      <Article title={post.title} date={post.date} tag={post.tag} lede={post.excerpt} coverImage={post.coverImage} content={post.content} back={{ href: '/projects', label: 'Projects' }}>
        {post.gallery ? (
          <div className="mt-16">
            <Gallery images={post.gallery.map((g, i) => ({ src: g, gridArea: `img${i + 1}`, alt: `${post.title}, photo ${i + 1}` }))} />
          </div>
        ) : null}
      </Article>
    </>
  )
}

export async function getStaticProps({ params }: { params: { slug: string } }) {
  const post = getProjectBySlug(params.slug, ['title', 'date', 'slug', 'content', 'ogImage', 'coverImage', 'gallery', 'tag', 'excerpt'])
  const content = await markdownToHtml(post.content || '')
  return { props: { post: { ...post, content } } }
}

export async function getStaticPaths() {
  // Only published projects get a page; drafts are not exported (ROB-160).
  const projects = getAllProjects(['slug', 'isPublished']).filter((p) => (p.isPublished as unknown) === true)
  return { paths: projects.map((p) => ({ params: { slug: p.slug } })), fallback: false }
}
