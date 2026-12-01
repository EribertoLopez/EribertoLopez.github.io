import View from '../../components/shell/View'
import ViewHead from '../../components/shell/ViewHead'
import CoverRail, { RAIL_HINT, RailCard } from '../../components/rail/CoverRail'
import railView from '../../components/rail/RailView.module.css'
import { getAllProjects } from '../../lib/api'
import { firstSentence } from '../../lib/cards'
import type Project from '../../types/project'

// Shown after the published projects: the dashed "On the bench / Coming soon" tile from the design.
const BENCH: RailCard = {
  key: 'on-the-bench',
  title: 'On the bench',
  tag: 'On the bench',
  caption: 'Something new is on the bench.',
  variant: 'bench',
}

const DESCRIPTION = 'Things made away from the keyboard, and one thing still on the bench.'

export default function ProjectsIndex({ cards }: { cards: RailCard[] }) {
  return (
    <View title="Projects" description={DESCRIPTION} image="/og/projects.png">
      <div className={railView.screen}>
        <ViewHead
          number="03"
          title="Projects"
          description={DESCRIPTION}
          hint={RAIL_HINT}
        />
        <CoverRail cards={cards} label="Projects" />
      </div>
    </View>
  )
}

export const getStaticProps = async () => {
  const projects = getAllProjects(['title', 'date', 'slug', 'excerpt', 'isPublished', 'tag', 'cardTitle', 'cardCaption', 'cardImage', 'coverImage']).filter(
    (p) => (p.isPublished as unknown) === true
  ) as unknown as Project[]
  const cards: RailCard[] = projects.map((p) => ({
    key: p.slug,
    title: p.cardTitle || p.title,
    tag: p.tag || 'Project',
    caption: p.cardCaption || firstSentence(p.excerpt),
    href: `/projects/${p.slug}`,
    image: p.cardImage || p.coverImage,
    cta: 'Open',
  }))
  return { props: { cards: [...cards, BENCH] } }
}
