import View from '../../components/shell/View'
import ViewHead from '../../components/shell/ViewHead'
import CoverRail, { RAIL_HINT, RailCard } from '../../components/rail/CoverRail'
import railView from '../../components/rail/RailView.module.css'
import { getAllPosts } from '../../lib/api'
import { firstSentence } from '../../lib/cards'
import { assertTagged } from '../../lib/writing'
import type Post from '../../types/post'

const DESCRIPTION = 'Notes on AI agents, build logs, how I work, and the occasional personal post.'

// Latest and AI merge into one Writing view (decision 2026-11-30): one list, one tag per post, newest first.
export default function WritingIndex({ cards }: { cards: RailCard[] }) {
  return (
    <View title="Writing" description={DESCRIPTION} image="/og/writing.png">
      <div className={railView.screen}>
        <ViewHead
          number="02"
          title="Writing"
          description={DESCRIPTION}
          hint={RAIL_HINT}
        />
        <CoverRail cards={cards} label="Articles" />
      </div>
    </View>
  )
}

export const getStaticProps = async () => {
  const posts = getAllPosts(['title', 'date', 'slug', 'excerpt', 'isPublished', 'tag', 'cardTitle', 'cardCaption', 'cardImage']).filter(
    (p) => (p.isPublished as unknown) === true
  ) as unknown as Post[]
  assertTagged(posts)
  const cards: RailCard[] = posts.map((p) => ({
    key: p.slug,
    title: p.cardTitle || p.title,
    tag: p.tag as string,
    caption: p.cardCaption || firstSentence(p.excerpt),
    href: `/writing/${p.slug}`,
    ...(p.cardImage ? { image: p.cardImage } : {}),
    cta: 'Read',
  }))
  return { props: { cards } }
}
