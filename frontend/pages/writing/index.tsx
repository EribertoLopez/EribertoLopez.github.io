import View from '../../components/shell/View'
import ViewHead from '../../components/shell/ViewHead'
import EntryList from '../../components/EntryList'
import { getAllPosts } from '../../lib/api'
import { assertTagged } from '../../lib/writing'
import type Post from '../../types/post'

// Latest and AI merge into one Writing view (decision 2026-11-30): one list, one tag per post.
export default function WritingIndex({ posts }: { posts: Post[] }) {
  return (
    <View title="Writing">
      <ViewHead number="02" title="Writing" description="Notes on AI agents, build logs, how I work, and the occasional personal post." />
      <EntryList entries={posts} basePath="/writing" />
    </View>
  )
}

export const getStaticProps = async () => {
  const posts = getAllPosts(['title', 'date', 'slug', 'excerpt', 'isPublished', 'tag']).filter((p) => (p.isPublished as unknown) === true)
  assertTagged(posts)
  return { props: { posts } }
}
