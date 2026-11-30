import View from '../../components/shell/View'
import ViewHead from '../../components/shell/ViewHead'
import EntryList from '../../components/EntryList'
import { getAllProjects } from '../../lib/api'
import type Project from '../../types/project'

// Interim list inside the new shell. The card rail comes in P-ROB-45.
export default function ProjectsIndex({ projects }: { projects: Project[] }) {
  return (
    <View title="Projects">
      <ViewHead number="03" title="Projects" description="Things made away from the keyboard." />
      <EntryList entries={projects} basePath="/projects" />
    </View>
  )
}

export const getStaticProps = async () => {
  const projects = getAllProjects(['title', 'date', 'slug', 'excerpt', 'isPublished']).filter((p) => (p.isPublished as unknown) === true)
  return { props: { projects } }
}
