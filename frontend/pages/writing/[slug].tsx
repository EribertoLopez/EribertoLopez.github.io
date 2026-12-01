import ErrorPage from 'next/error'
import Head from 'next/head'
import Article from '../../components/Article'
import { getAllPosts, getPostBySlug } from '../../lib/api'
import markdownToHtml from '../../lib/markdownToHtml'
import type PostType from '../../types/post'

export default function WritingPost({ post }: { post: PostType }) {
  if (!post?.slug) return <ErrorPage statusCode={404} />
  return (
    <>
      {post.ogImage?.url ? (
        <Head>
          <meta property="og:image" content={post.ogImage.url} />
        </Head>
      ) : null}
      <Article title={post.title} date={post.date} tag={post.tag} lede={post.excerpt} coverImage={post.coverImage} content={post.content} back={{ href: '/writing', label: 'Writing' }} />
    </>
  )
}

export async function getStaticProps({ params }: { params: { slug: string } }) {
  const post = getPostBySlug(params.slug, ['title', 'date', 'slug', 'content', 'ogImage', 'coverImage', 'tag', 'excerpt'])
  const content = await markdownToHtml(post.content || '')
  return { props: { post: { ...post, content } } }
}

// Only published posts get a page. Drafts (isPublished: false, e.g. the Next.js starter posts) are not exported (ROB-160).
export async function getStaticPaths() {
  const posts = getAllPosts(['slug', 'isPublished']).filter((p) => (p.isPublished as unknown) === true)
  return { paths: posts.map((p) => ({ params: { slug: p.slug } })), fallback: false }
}
